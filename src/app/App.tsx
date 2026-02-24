import { useState } from "react";
import { Menu, Upload, Trash2, HelpCircle, Settings, X } from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Slider } from "./components/ui/slider";
import { Checkbox } from "./components/ui/checkbox";
import { Label } from "./components/ui/label";

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [writingArea, setWritingArea] = useState("");
  const [hint, setHint] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [difficultyLevel, setDifficultyLevel] = useState([3]); // 1-10 scale
  const [hintsReceived, setHintsReceived] = useState(0);
  
  // Settings
  const [maxHints, setMaxHints] = useState(5);
  const [forceLimit, setForceLimit] = useState(true);

  // Calculate word count
  const wordCount = writingArea.trim().split(/\s+/).filter(word => word.length > 0).length;
  
  // Calculate required words and segments based on difficulty
  // Beginner (1) = 0 words required, 1 segment (always filled)
  // Understanding (10) = 100 words, 10 segments
  const totalSegments = difficultyLevel[0];
  const requiredWords = difficultyLevel[0] === 1 ? 0 : difficultyLevel[0] * 10;
  
  // Calculate writing progress (number of segments filled)
  let filledSegments = 0;
  let canSubmit = false;
  
  if (difficultyLevel[0] === 1) {
    // Beginner mode: always can submit
    filledSegments = 1;
    canSubmit = true;
  } else {
    // Higher difficulty: calculate based on word count
    const wordsPerSegment = requiredWords / totalSegments;
    filledSegments = Math.min(Math.floor(wordCount / wordsPerSegment), totalSegments);
    canSubmit = filledSegments >= totalSegments;
  }

  const generateHint = (promptText: string, writingText: string) => {
    const hints = [
      "💡 Try adding more specific details to make your response clearer.",
      "💡 Consider structuring your thoughts with bullet points.",
      "💡 You might want to elaborate on the main points you've mentioned.",
      "💡 Adding examples could strengthen your response.",
      "💡 Think about including a conclusion to wrap up your thoughts.",
      "💡 Great start! Consider exploring different perspectives on this topic.",
      "💡 You could enhance this by comparing and contrasting key ideas.",
      "💡 Try breaking down complex concepts into simpler terms.",
    ];
    return hints[Math.floor(Math.random() * hints.length)];
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    
    // Check if hints limit reached
    if (forceLimit && hintsReceived >= maxHints) {
      setHint("⚠️ You've reached the maximum number of hints allowed!");
      setShowHint(true);
      return;
    }
    
    if (prompt.trim() || writingArea.trim()) {
      const generatedHint = generateHint(prompt, writingArea);
      setHint(generatedHint);
      setShowHint(true);
      setHintsReceived(hintsReceived + 1);
    }
  };

  const handleClear = () => {
    setPrompt("");
    setWritingArea("");
    setHint("");
    setShowHint(false);
    setHintsReceived(0);
    setIsMenuOpen(true);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt,.md";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          setWritingArea((prev) => prev + (prev ? "\n\n" : "") + content);
          setHint(`✅ Successfully imported ${file.name}!`);
          setShowHint(true);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleHelp = () => {
    setHint(
      "ℹ️ How to use: Set your difficulty level, enter a question, then write your answer. The progress bar fills as you write. When full, you can submit to get a hint! You can import text files to add to your answer."
    );
    setShowHint(true);
  };

  return (
    <div className="size-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Difficulty Slider - Above the main container */}
      <div className="w-full max-w-4xl mb-4 bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <HelpCircle className="size-6 text-gray-600 mb-1" />
            <span className="text-xs text-gray-500">Beginner</span>
          </div>
          <div className="flex-1">
            <Slider
              value={difficultyLevel}
              onValueChange={(value) => {
                setDifficultyLevel(value);
              }}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
          </div>
          <div className="flex flex-col items-center">
            <svg className="size-6 text-green-600 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-xs text-gray-500">Understanding</span>
          </div>
        </div>
        <div className="text-center mt-2 text-sm text-gray-600">
          Required words: {requiredWords}
        </div>
      </div>

      {/* Main Tablet Container */}
      <div className="w-full max-w-4xl h-[70vh] bg-white rounded-lg shadow-2xl overflow-hidden flex">
        {/* Collapsible Side Menu */}
        {isMenuOpen && (
          <div className="w-32 bg-gray-50 border-r border-gray-200 flex flex-col p-3 gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-full h-10"
              onClick={() => setIsMenuOpen(false)}
            >
              <Menu className="size-5" />
            </Button>
            
            <Button
              variant="ghost"
              className="w-full h-auto flex-col gap-1 py-3"
              onClick={handleImport}
            >
              <Upload className="size-5" />
              <span className="text-xs">Import</span>
            </Button>
            
            <Button
              variant="ghost"
              className="w-full h-auto flex-col gap-1 py-3"
              onClick={handleClear}
            >
              <Trash2 className="size-5" />
              <span className="text-xs">Clear</span>
            </Button>
            
            <Button
              variant="ghost"
              className="w-full h-auto flex-col gap-1 py-3"
              onClick={() => setIsSettingsOpen(true)}
            >
              <Settings className="size-5" />
              <span className="text-xs">Settings</span>
            </Button>
            
            <div className="flex-1" />
            
            <Button
              variant="ghost"
              className="w-full h-auto flex-col gap-1 py-3"
              onClick={handleHelp}
            >
              <HelpCircle className="size-5" />
              <span className="text-xs">Help</span>
            </Button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden relative">
          {/* Menu button when sidebar is hidden */}
          {!isMenuOpen && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 left-2 z-10"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
          )}

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto pr-2">
            {/* Question Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question:
              </label>
              <Input
                type="text"
                placeholder="Enter your question..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Hints Counter and Writing Progress */}
            <div className="mb-4 space-y-3">
              {/* Hints Received Counter */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  # of Hints: {hintsReceived}
                </span>
                {forceLimit && (
                  <span className="text-xs text-gray-500">
                    (Max: {maxHints})
                  </span>
                )}
              </div>

              {/* Writing Progress Bar */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-600">Writing Progress:</span>
                  <span className="text-xs text-gray-500">
                    {wordCount}/{requiredWords} words
                  </span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: totalSegments }).map((_, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-8 border-2 border-gray-800 transition-colors ${
                        index < filledSegments
                          ? "bg-gradient-to-br from-green-400 to-green-500"
                          : "bg-white"
                      }`}
                      style={{
                        backgroundImage:
                          index < filledSegments
                            ? "repeating-linear-gradient(45deg, #22c55e, #22c55e 10px, #4ade80 10px, #4ade80 20px)"
                            : "none",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Writing Area */}
            <div className="mb-4">
              <Textarea
                placeholder="Start writing your answer here..."
                value={writingArea}
                onChange={(e) => setWritingArea(e.target.value)}
                className="w-full min-h-[300px] resize-none border-2 border-gray-300"
                rows={15}
              />
            </div>

            {/* Hint Display */}
            {showHint && hint && (
              <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded text-sm text-blue-900">
                {hint}
              </div>
            )}
          </div>

          {/* Fixed Submit Button at Bottom */}
          <div className="flex justify-end pt-4 border-t border-gray-200 bg-white">
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit || (forceLimit && hintsReceived >= maxHints)}
              className="bg-white text-black border-2 border-black hover:bg-gray-100 px-8 py-6 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit
            </Button>
          </div>
        </div>
      </div>

      {/* Settings Dialog */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Settings</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSettingsOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-4">
              {/* Number of Hints */}
              <div>
                <Label htmlFor="maxHints" className="text-sm font-medium">
                  # of Hints: {maxHints}
                </Label>
                <Input
                  id="maxHints"
                  type="number"
                  min={1}
                  max={20}
                  value={maxHints}
                  onChange={(e) => setMaxHints(parseInt(e.target.value) || 1)}
                  className="mt-2"
                />
              </div>

              {/* Force Limit Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="forceLimit"
                  checked={forceLimit}
                  onCheckedChange={(checked) => setForceLimit(checked as boolean)}
                />
                <Label
                  htmlFor="forceLimit"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Force Limit?
                </Label>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={() => setIsSettingsOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}