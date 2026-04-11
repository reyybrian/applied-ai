import { NextRequest, NextResponse } from "next/server";

interface PipelineStep {
  name: string;
  output: string;
}

function simulatePipeline(task: string): PipelineStep[] {
  const taskLower = task.toLowerCase();
  const steps: PipelineStep[] = [];

  // Step 1: Parse intent
  steps.push({
    name: "Intent Parser",
    output: `Identified task type: "${taskLower.includes("summar") ? "summarization" : taskLower.includes("analyz") ? "analysis" : taskLower.includes("generat") ? "generation" : "general processing"}". Extracted ${Math.floor(Math.random() * 5) + 3} key entities.`,
  });

  // Step 2: Route to agent
  const agents = ["ResearchAgent", "WriterAgent", "AnalysisAgent", "CoderAgent"];
  const selectedAgent = agents[Math.floor(Math.random() * agents.length)];
  steps.push({
    name: "Agent Router",
    output: `Routed to ${selectedAgent}. Confidence: ${(0.85 + Math.random() * 0.14).toFixed(2)}. Estimated complexity: ${["low", "medium", "high"][Math.floor(Math.random() * 3)]}.`,
  });

  // Step 3: Execute
  steps.push({
    name: selectedAgent,
    output: `Processed task "${task}". Generated ${Math.floor(Math.random() * 500) + 200} tokens. Applied ${Math.floor(Math.random() * 3) + 1} tool calls.`,
  });

  // Step 4: Validate output
  steps.push({
    name: "Output Validator",
    output: `Validation passed. Quality score: ${(0.88 + Math.random() * 0.11).toFixed(2)}. No policy violations detected. Response ready for delivery.`,
  });

  return steps;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const task: string = typeof body?.task === "string" ? body.task.trim() : "";

  if (!task) {
    return NextResponse.json({ error: "task is required" }, { status: 400 });
  }

  if (task.length > 500) {
    return NextResponse.json({ error: "task must be 500 characters or fewer" }, { status: 400 });
  }

  const steps = simulatePipeline(task);

  return NextResponse.json({
    task,
    status: "completed",
    steps,
    completedAt: new Date().toISOString(),
  });
}

export async function GET() {
  return NextResponse.json({
    name: "applied-ai pipeline API",
    version: "0.1.0",
    endpoints: {
      "POST /api/pipeline": "Run a task through the AI orchestration pipeline",
    },
  });
}
