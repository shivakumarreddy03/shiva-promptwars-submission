// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
  cleanup,
  fireEvent,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Switch } from "wouter";
import type { ReactNode } from "react";
import {
  createDemoState,
  createEmptyState,
  type AIResult,
} from "../../shared/career";

const mocks = vi.hoisted(() => ({
  ai: vi.fn(),
  save: vi.fn(),
  refetch: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  user: null as null | { id: number; name: string },
}));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    career: {
      load: { useQuery: () => ({ refetch: mocks.refetch }) },
      save: { useMutation: () => ({ mutateAsync: mocks.save }) },
      ai: { useMutation: () => ({ mutateAsync: mocks.ai }) },
    },
  },
}));
vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: mocks.user, loading: false, logout: mocks.logout }),
}));
vi.mock("@/const", () => ({ startLogin: mocks.login }));
vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("streamdown", () => ({
  Streamdown: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
import { CareerProvider, useCareer } from "./contexts/CareerContext";
import Dashboard from "./pages/Dashboard";
import Discover from "./pages/Discover";
import Roadmap from "./pages/Roadmap";
import Learn from "./pages/Learn";
import Projects from "./pages/Projects";
import Profile from "./pages/Profile";
import Agent from "./pages/Agent";
import Opportunities from "./pages/Opportunities";
import Shell from "./components/career/Shell";

function StateProbe() {
  const { state, enterAccount, enterDemo } = useCareer();
  return (
    <>
      <pre data-testid="state">{JSON.stringify(state)}</pre>
      <button onClick={enterAccount}>Use private workspace</button>
      <button onClick={enterDemo}>Use demo workspace</button>
    </>
  );
}
function Journey() {
  return (
    <CareerProvider>
      <StateProbe />
      <Switch>
        <Route path="/discover" component={Discover} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/learn" component={Learn} />
        <Route path="/projects" component={Projects} />
        <Route path="/profile" component={Profile} />
        <Route path="/agent" component={Agent} />
        <Route path="/opportunities" component={Opportunities} />
        <Route component={Dashboard} />
      </Switch>
    </CareerProvider>
  );
}
const snapshot = () =>
  JSON.parse(screen.getByTestId("state").textContent || "{}") as ReturnType<
    typeof createDemoState
  >;
const weekly = {
  goals: ["Practise functions", "Build a game", "Review your code"],
  skills: ["Python"],
  resourceIds: ["python"],
  activity: "Build a number guessing game.",
  milestone: "Learn Python fundamentals",
  motivation: "One step at a time.",
};
function mockAI({ action }: { action: string }): Promise<AIResult> {
  if (action === "interest")
    return Promise.resolve({
      summary: "Your interest in logical problems opens several paths.",
      careers: [
        {
          title: "Software Developer",
          reason: "You like technology and problem-solving.",
          education:
            "After Intermediate, explore a relevant degree or diploma.",
          skills: ["Python"],
          opportunities: "Projects and age-appropriate communities.",
          growth: "Explore web or systems roles.",
          alternatives: ["Data Analyst"],
        },
      ],
    });
  if (action === "roadmap")
    return Promise.resolve({
      summary: "Your draft roadmap.",
      milestones: [
        {
          id: "new1",
          title: "Learn Python functions",
          description: "Build on basic C by practising functions.",
          skills: ["Python"],
          resourceIds: ["python"],
          duration: "2 weeks",
          completed: false,
        },
      ],
    });
  if (action === "weekly")
    return Promise.resolve({ summary: "A focused week.", weeklyPlan: weekly });
  if (action === "learning")
    return Promise.resolve({
      summary: "Your tailored plan.",
      learning: {
        skillGaps: ["Python"],
        recommendations: [
          { resourceId: "python", reason: "Builds on your C knowledge." },
        ],
        dailyTasks: [
          {
            id: "newtask",
            day: "Monday",
            title: "Practise Python functions",
            duration: "30 min",
            completed: false,
          },
        ],
      },
    });
  return Promise.resolve({
    summary: "A useful next step.",
    answer:
      "Ananya, build on your Basic C Programming with Python functions and a number guessing game.",
  });
}
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  mocks.user = null;
  vi.clearAllMocks();
  mocks.ai.mockImplementation(mockAI);
  mocks.save.mockResolvedValue({ success: true });
  mocks.refetch.mockResolvedValue({ data: null, error: null });
  mocks.logout.mockResolvedValue(undefined);
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    configurable: true,
    value: vi.fn(),
  });
});
afterEach(() => cleanup());

describe("interactive student journey", () => {
  it("completes a roadmap milestone, updates dashboard progress, and survives a remount", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/roadmap");
    const view = render(<Journey />);
    await user.click(screen.getByRole("button", { name: "Mark as completed" }));
    expect(snapshot().milestones.filter(m => m.completed)).toHaveLength(3);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
      "30"
    );
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem("careercompass-demo-v1")!).milestones[2]
          .completed
      ).toBe(true)
    );
    view.unmount();
    window.history.replaceState({}, "", "/");
    render(<Journey />);
    expect(screen.getByText("Hey Ananya, let’s make progress")).toBeTruthy();
    expect(
      screen
        .getAllByRole("progressbar")
        .some(el => el.getAttribute("aria-valuenow") === "30")
    ).toBe(true);
  });
  it("saves the full student profile and immediately changes the dashboard greeting", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/profile");
    render(<Journey />);
    const name = screen.getByLabelText("Your name");
    await user.clear(name);
    await user.type(name, "Shiva");
    await user.selectOptions(
      screen.getByLabelText("Current education"),
      "Class 10"
    );
    await user.click(screen.getByRole("button", { name: "Save my profile" }));
    expect(snapshot().profile.name).toBe("Shiva");
    expect(snapshot().profile.education).toBe("Class 10");
    expect(
      JSON.parse(localStorage.getItem("careercompass-demo-v1")!).profile.name
    ).toBe("Shiva");
  });
  it("tracks daily activities, completed skills, saved resources and level filters", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn");
    render(<Journey />);
    await user.click(screen.getAllByRole("checkbox")[2]);
    expect(snapshot().tasks[2].completed).toBe(true);
    await user.type(
      screen.getByRole("textbox", { name: "Skill you have completed" }),
      "Python basics"
    );
    await user.click(screen.getByRole("button", { name: "Add skill" }));
    expect(snapshot().completedSkills).toContain("Python basics");
    await user.click(
      screen.getByRole("button", { name: "Save The Python Tutorial" })
    );
    expect(snapshot().savedResources).toContain("python");
    await user.click(screen.getByRole("button", { name: "Advanced" }));
    expect(screen.getByText("Extend your front-end skills")).toBeTruthy();
    expect(screen.queryByText("The Python Tutorial")).toBeNull();
  });
  it("starts and completes a project from its implementation guide", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/projects");
    render(<Journey />);
    await user.click(
      screen.getAllByRole("button", { name: "Explore this project" })[0]
    );
    expect(screen.getByText("Your build guide")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Start this project" })
    );
    expect(snapshot().projects[0].status).toBe("In progress");
    await user.click(screen.getByRole("button", { name: "Mark completed" }));
    expect(snapshot().projects[0].status).toBe("Completed");
  });
  it("completes all eight reflection questions, chooses a career, accepts an editable generated roadmap", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/discover");
    render(<Journey />);
    await user.click(
      screen.getByRole("button", { name: "Discover my career options" })
    );
    for (let i = 0; i < 8; i++) {
      const options =
        document.querySelectorAll<HTMLButtonElement>(".answer-option");
      await user.click(options[0]);
      await user.click(
        screen.getByRole("button", {
          name: i === 7 ? "Explore my recommendations" : "Next question",
        })
      );
    }
    await screen.findByText("Your personalised possibilities");
    expect(snapshot().assessment).toHaveLength(8);
    await user.click(
      screen.getByRole("button", { name: "Choose this direction" })
    );
    await user.click(
      screen.getByRole("button", { name: "Choose & build roadmap" })
    );
    await screen.findByRole("dialog", { name: "A new path to your goal" });
    const title = screen.getByRole("textbox", { name: "Milestone 1 title" });
    await user.clear(title);
    await user.type(title, "Practise Python functions");
    await user.click(screen.getByRole("button", { name: "Accept my roadmap" }));
    expect(snapshot().milestones[0].title).toBe("Practise Python functions");
    expect(snapshot().milestones[0].completed).toBe(false);
    expect(mocks.ai.mock.calls.map(c => c[0].action)).toEqual([
      "interest",
      "roadmap",
    ]);
    expect(mocks.ai.mock.calls[0][0].demo).toBe(true);
  });
  it("generates, edits, accepts and persists a weekly AI plan", async () => {
    const user = userEvent.setup();
    render(<Journey />);
    await user.click(screen.getByRole("button", { name: "Plan my week" }));
    await screen.findByText("Your three priorities");
    await user.click(screen.getByRole("button", { name: "Edit goals" }));
    const goal = screen.getByRole("textbox", { name: "Weekly goal 1" });
    await user.clear(goal);
    await user.type(goal, "Practise Python for 20 minutes");
    await user.click(screen.getByRole("button", { name: "Accept plan" }));
    expect(snapshot().weeklyPlan?.goals[0]).toBe(
      "Practise Python for 20 minutes"
    );
    expect(screen.getByText("Your accepted weekly priorities")).toBeTruthy();
  });
  it("accepts an AI learning checklist and shows retryable failures without losing chat input", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn");
    const view = render(<Journey />);
    await user.click(
      screen.getByRole("button", { name: "Personalise my learning" })
    );
    await user.click(screen.getByRole("button", { name: "Ask Gemini" }));
    await screen.findByText("Your proposed week");
    await user.click(
      screen.getByRole("button", { name: "Accept learning plan" })
    );
    expect(snapshot().tasks[0].title).toBe("Practise Python functions");
    view.unmount();
    window.history.replaceState({}, "", "/agent");
    mocks.ai.mockRejectedValueOnce(
      new Error("The AI service timed out. Please retry in a moment.")
    );
    render(<Journey />);
    await user.type(
      screen.getByRole("textbox", { name: "Message your career companion" }),
      "What should I learn next?"
    );
    await user.click(screen.getByRole("button", { name: "Send message" }));
    await screen.findByRole("alert");
    expect(
      (
        screen.getByRole("textbox", {
          name: "Message your career companion",
        }) as HTMLTextAreaElement
      ).value
    ).toBe("What should I learn next?");
    expect(snapshot().messages).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByText(
      "Ananya, build on your Basic C Programming with Python functions and a number guessing game."
    );
    expect(snapshot().messages).toHaveLength(2);
    expect(mocks.ai.mock.calls.at(-1)?.[0].state.tasks[0].title).toBe(
      "Practise Python functions"
    );
  });
  it("filters official opportunities without presenting directories as live vacancies", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/opportunities");
    render(<Journey />);
    await user.click(screen.getByRole("button", { name: "Scholarships" }));
    expect(
      screen
        .getByRole("link", { name: "Explore official directory" })
        .getAttribute("href")
    ).toBe("https://scholarships.gov.in/");
    expect(screen.getByText("Varies by listing")).toBeTruthy();
  });
  it("keeps private account hydration and saves separate from the local demo", async () => {
    const user = userEvent.setup();
    mocks.user = { id: 42, name: "Private Student" };
    const privateState = createEmptyState("Private Student");
    mocks.refetch.mockResolvedValue({ data: privateState, error: null });
    render(<Journey />);
    await user.click(
      screen.getByRole("button", { name: "Use private workspace" })
    );
    await waitFor(() =>
      expect(snapshot().profile.name).toBe("Private Student")
    );
    await waitFor(() => expect(mocks.save).toHaveBeenCalled());
    expect(
      mocks.save.mock.calls.every(c => c[0].profile.name === "Private Student")
    ).toBe(true);
    await user.click(
      screen.getByRole("button", { name: "Use demo workspace" })
    );
    await waitFor(() => expect(snapshot().profile.name).toBe("Ananya"));
    expect(
      JSON.parse(localStorage.getItem("careercompass-demo-v1")!).profile.name
    ).toBe("Ananya");
  });
  it("pauses private editing after a load error and safely retries", async () => {
    const user = userEvent.setup();
    mocks.user = { id: 42, name: "Private Student" };
    localStorage.setItem("careercompass-mode", "account");
    mocks.refetch.mockResolvedValueOnce({
      data: undefined,
      error: new Error("Saved data is unavailable"),
    });
    render(
      <CareerProvider>
        <Shell>
          <p>Private loaded content</p>
        </Shell>
      </CareerProvider>
    );
    await screen.findByText("Let’s reconnect to your journey.");
    expect(screen.queryByText("Private loaded content")).toBeNull();
    expect(mocks.save).not.toHaveBeenCalled();
    mocks.refetch.mockResolvedValueOnce({
      data: createEmptyState("Private Student"),
      error: null,
    });
    await user.click(screen.getByRole("button", { name: "Retry loading" }));
    await screen.findByText("Private loaded content");
  });

  it("opens and closes mobile navigation using working controls", async () => {
    const user = userEvent.setup();
    render(
      <CareerProvider>
        <Shell>
          <p>Workspace content</p>
        </Shell>
      </CareerProvider>
    );
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(document.querySelector(".sidebar")?.classList.contains("open")).toBe(
      true
    );
    await user.click(
      screen.getAllByRole("button", { name: "Close navigation" })[1]
    );
    expect(document.querySelector(".sidebar")?.classList.contains("open")).toBe(
      false
    );
  });
});
