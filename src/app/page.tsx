import CharterClient from "@/components/CharterClient";
import {
  computeTelemetry,
  loadVotes,
  readCanonicalPrompt,
} from "@/lib/votes";

const CANONICAL_REPO_URL = "https://github.com/eliospina/nbeu-charter";

export default function HomePage() {
  const votes = loadVotes();
  const telemetry = computeTelemetry(votes);
  const promptText = readCanonicalPrompt();
  const repoUrl =
    process.env.NEXT_PUBLIC_REPO_URL?.trim() || CANONICAL_REPO_URL;

  return (
    <CharterClient
      votes={votes}
      telemetry={telemetry}
      promptText={promptText}
      repoUrl={repoUrl}
    />
  );
}
