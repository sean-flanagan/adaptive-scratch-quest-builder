const profiles = {
  competitive: {
    label: "Competitive Learner",
    frame:
      "Turn the Scratch maze into a five-level coding challenge. Students earn points for working movement controls, collecting keys, using conditionals correctly, and debugging without removing core requirements.",
    task:
      "Build a maze game where the sprite reaches the goal, avoids at least one obstacle, and uses events, loops, and conditionals. Add a score variable and one bonus challenge for early finishers.",
    supports: [
      "Checkpoint badges after movement, obstacle logic, and win condition",
      "Debugging prompt: What should happen before the score changes?",
      "Extension challenge: Add a timer or second level",
    ],
    evidence: [
      "Completion of each checkpoint",
      "Number of debugging attempts before success",
      "Student self-rating after the final challenge",
    ],
  },
  narrative: {
    label: "Narrative Learner",
    frame:
      "Turn the Scratch maze into a story mission. The sprite becomes a character trying to reach a destination, unlock a message, or rescue an object while still meeting the coding requirements.",
    task:
      "Build a maze story where the character moves through a setting, makes at least one conditional choice, and reaches an ending screen. The code must still include events, loops, conditionals, and debugging notes.",
    supports: [
      "Story planner with character, setting, obstacle, and ending",
      "Debugging prompt: Does the code support the story moment?",
      "Teacher check for balance between design time and coding time",
    ],
    evidence: [
      "Completion of required code blocks",
      "Quality of story-code alignment",
      "Reflection on how the story helped or distracted from coding",
    ],
  },
  social: {
    label: "Social Learner",
    frame:
      "Turn the Scratch maze into a partner design sprint. Students use defined roles so collaboration supports coding instead of replacing individual thinking.",
    task:
      "Work with a partner to build and test a maze game. One student starts as driver and one as debugger, then roles switch. Each partner must explain one event, one loop, and one conditional.",
    supports: [
      "Role cards: driver, debugger, tester, feedback partner",
      "Peer feedback sentence starters",
      "Teacher check-in for equal participation",
    ],
    evidence: [
      "Partner role completion",
      "Peer feedback quality",
      "Student explanation of one code decision",
    ],
  },
};

const form = document.querySelector("#surveyForm");
const badge = document.querySelector("#profileBadge");
const lessonFrame = document.querySelector("#lessonFrame");
const studentTask = document.querySelector("#studentTask");
const teacherSupports = document.querySelector("#teacherSupports");
const evidenceList = document.querySelector("#evidenceList");
const confidence = document.querySelector("#confidence");
const confidenceLabel = document.querySelector("#confidenceLabel");
const printReport = document.querySelector("#printReport");
const runSimulation = document.querySelector("#runSimulation");
const learnerCards = document.querySelector("#learnerCards");
const dataRows = document.querySelector("#dataRows");
const metricLearners = document.querySelector("#metricLearners");
const metricEngagement = document.querySelector("#metricEngagement");
const metricCompletion = document.querySelector("#metricCompletion");
const metricRevision = document.querySelector("#metricRevision");
const promptProfile = document.querySelector("#promptProfile");
const reflectionPrompt = document.querySelector("#reflectionPrompt");
const reportDraft = document.querySelector("#reportDraft");
const copyReport = document.querySelector("#copyReport");

const simulatedLearners = [
  { name: "Ari", profile: "competitive", confidence: 4, completed: true, engagement: 5, note: "Finished quickly and added a bonus timer." },
  { name: "Maya", profile: "narrative", confidence: 3, completed: true, engagement: 5, note: "Used the maze as a rescue mission story." },
  { name: "Leo", profile: "social", confidence: 2, completed: false, engagement: 3, note: "Needed clearer partner roles before coding." },
  { name: "Sam", profile: "competitive", confidence: 5, completed: true, engagement: 4, note: "Liked checkpoint badges and level goals." },
  { name: "Nia", profile: "narrative", confidence: 4, completed: true, engagement: 4, note: "Spent extra time polishing sprites and ending screen." },
  { name: "Owen", profile: "social", confidence: 3, completed: true, engagement: 4, note: "Peer testing improved debugging accuracy." },
  { name: "Izzy", profile: "competitive", confidence: 2, completed: true, engagement: 4, note: "Used the debugging prompts to recover from errors." },
  { name: "Kai", profile: "narrative", confidence: 2, completed: false, engagement: 4, note: "Strong story idea, needed more coding checkpoints." },
  { name: "Rae", profile: "social", confidence: 4, completed: true, engagement: 5, note: "Explained conditionals well during partner share-out." },
  { name: "Jules", profile: "competitive", confidence: 3, completed: true, engagement: 5, note: "Asked for a second-level extension challenge." },
  { name: "Tess", profile: "narrative", confidence: 3, completed: true, engagement: 4, note: "Reflection connected story choices to debugging." },
  { name: "Noah", profile: "social", confidence: 2, completed: false, engagement: 3, note: "Collaboration helped, but time management was hard." },
];

function selectedProfile() {
  return new FormData(form).get("motivation") || "competitive";
}

function checkedSupports() {
  return [...form.querySelectorAll('input[name="support"]:checked')].map((input) => input.value);
}

function renderList(target, items) {
  target.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
}

function updatePrototype() {
  const key = selectedProfile();
  const profile = profiles[key];
  const supportChoices = checkedSupports();

  badge.className = `profile-badge ${key}`;
  badge.querySelector("strong").textContent = profile.label;
  lessonFrame.textContent = profile.frame;
  studentTask.textContent = profile.task;
  confidenceLabel.textContent = `${confidence.value} / 5`;

  const supports = [...profile.supports];
  if (supportChoices.length) {
    supports.push(`Survey-selected supports: ${supportChoices.join(", ")}.`);
  }
  if (Number(confidence.value) <= 2) {
    supports.push("Add a worked example before independent building because confidence is low.");
  }
  if (Number(confidence.value) >= 4) {
    supports.push("Offer an extension prompt because confidence is high.");
  }

  renderList(teacherSupports, supports);
  renderList(evidenceList, profile.evidence);
  updateLabText(key);
  updateReport();
}

function groupStats(learners) {
  return ["competitive", "narrative", "social"].map((profile) => {
    const group = learners.filter((learner) => learner.profile === profile);
    const completed = group.filter((learner) => learner.completed).length;
    const avgEngagement =
      group.reduce((sum, learner) => sum + learner.engagement, 0) / Math.max(group.length, 1);
    const patterns = {
      competitive: "Responded well to levels, badges, timed debugging, and bonus challenges.",
      narrative: "Used story framing to connect sprites, obstacles, and ending screens.",
      social: "Collaboration improved debugging, but role clarity affected completion.",
    };

    return {
      profile,
      label: profiles[profile].label.replace(" Learner", ""),
      learners: group.length,
      completion: Math.round((completed / Math.max(group.length, 1)) * 100),
      engagement: avgEngagement.toFixed(1),
      pattern: patterns[profile],
    };
  });
}

function renderSimulation() {
  const learners = simulatedLearners;
  const completed = learners.filter((learner) => learner.completed).length;
  const avgEngagement =
    learners.reduce((sum, learner) => sum + learner.engagement, 0) / learners.length;

  metricLearners.textContent = String(learners.length);
  metricEngagement.textContent = `${avgEngagement.toFixed(1)} / 5`;
  metricCompletion.textContent = `${Math.round((completed / learners.length) * 100)}%`;
  metricRevision.textContent = "Role clarity";

  learnerCards.innerHTML = "";
  learners.forEach((learner) => {
    const card = document.createElement("article");
    card.className = `learner-card ${learner.profile}`;
    card.innerHTML = `
      <strong>${learner.name}</strong>
      <span>${profiles[learner.profile].label}</span>
      <p>${learner.completed ? "Completed" : "Needs revision"} | Engagement ${learner.engagement}/5</p>
      <p>${learner.note}</p>
    `;
    learnerCards.appendChild(card);
  });

  dataRows.innerHTML = "";
  groupStats(learners).forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.label}</td>
      <td>${row.learners}</td>
      <td>${row.completion}%</td>
      <td>${row.engagement} / 5</td>
      <td>${row.pattern}</td>
    `;
    dataRows.appendChild(tr);
  });

  updateReport();
}

function updateLabText(key) {
  const profileName = profiles[key].label.toLowerCase();
  promptProfile.textContent = profileName;
  const prompts = {
    competitive:
      "Which coding challenge did you complete today, and what helped you debug when the score or level system did not work?",
    narrative:
      "How did your story mission shape your coding choices, and where did you have to debug the connection between code and story?",
    social:
      "What did your partner help you notice, and how did collaboration change the way you debugged the maze?",
  };
  reflectionPrompt.textContent = prompts[key];
}

function updateReport() {
  if (!reportDraft) return;
  const key = selectedProfile();
  const completed = simulatedLearners.filter((learner) => learner.completed).length;
  const completionRate = Math.round((completed / simulatedLearners.length) * 100);
  const avgEngagement = (
    simulatedLearners.reduce((sum, learner) => sum + learner.engagement, 0) /
    simulatedLearners.length
  ).toFixed(1);

  reportDraft.value = `Phase 4 Implementation Summary

For Phase 4, I implemented a proof-of-concept version of my AI-powered adaptive gamification system for a middle school Scratch maze lesson. The prototype uses a short motivation survey to match a learner with one of three lesson frames: competitive, narrative, or social. The current selected learner is matched with the ${profiles[key].label} pathway. The learning objective stays the same across all versions: students create a Scratch maze using events, loops, conditionals, and debugging.

For data collection, I used simulated learner profiles because this implementation was completed as a prototype rather than a full classroom trial. The simulated class included ${simulatedLearners.length} learners. The overall completion rate was ${completionRate}%, and the average engagement rating was ${avgEngagement}/5. Competitive learners responded well to levels and checkpoint badges, narrative learners engaged with story-based missions, and social learners benefited from peer testing but needed clearer collaboration roles.

My critical reflection is that AI can help a teacher quickly generate differentiated lesson versions without changing the core academic goal. However, the system still requires teacher judgment. The survey may oversimplify student motivation, and AI-generated lesson variations need to be checked for clarity, accessibility, privacy, bias, and age-appropriate language.

For the next iteration, I would refine the survey questions, give students some choice between modes, improve the teacher dashboard, and collect real student feedback from a small classroom pilot.`;
}

form.addEventListener("input", updatePrototype);
runSimulation.addEventListener("click", renderSimulation);
printReport.addEventListener("click", () => window.print());
copyReport.addEventListener("click", async () => {
  reportDraft.select();
  try {
    await navigator.clipboard.writeText(reportDraft.value);
    copyReport.textContent = "Copied";
    setTimeout(() => {
      copyReport.textContent = "Copy summary";
    }, 1200);
  } catch {
    document.execCommand("copy");
  }
});
renderSimulation();
updatePrototype();
