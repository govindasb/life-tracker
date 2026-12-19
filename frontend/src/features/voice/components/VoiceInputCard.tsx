import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, PlusCircle, Sparkles, Trash2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import {
  getSpeechRecognitionCtor,
  VOICE_EXAMPLE_PROMPTS,
  type SpeechRecognitionLike,
} from '../shared/speechRecognition';

interface VoiceInputCardProps {
  transcript: string;
  aiConfigured: boolean;
  statusMessage: string;
  parsing: boolean;
  onChangeTranscript: (text: string) => void;
  onParse: () => void;
  onOpenManualDraft: () => void;
}

export function VoiceInputCard({
  transcript,
  aiConfigured,
  statusMessage,
  parsing,
  onChangeTranscript,
  onParse,
  onOpenManualDraft,
}: VoiceInputCardProps) {
  const speechSupported = getSpeechRecognitionCtor() !== null;
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef(transcript);
  transcriptRef.current = transcript;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleRecording = () => {
    setSpeechError(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      setInterimText('');
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechError('Browser Speech Recognition is not supported here. You can type directly.');
      return;
    }

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript;
        } else {
          interimChunk += res[0].transcript;
        }
      }
      if (finalChunk.trim()) {
        const next = transcriptRef.current.trim()
          ? `${transcriptRef.current.trim()} ${finalChunk.trim()}`
          : finalChunk.trim();
        onChangeTranscript(next);
      }
      setInterimText(interimChunk);
    };

    rec.onerror = (event) => {
      setSpeechError(`Microphone error: ${event.error}`);
      setListening(false);
      setInterimText('');
    };

    rec.onend = () => {
      setListening(false);
      setInterimText('');
    };

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-white">Voice Router</h2>
            <StatusBadge
              label={aiConfigured ? 'Gemini Flash Ready' : 'API Key Needed for AI'}
              tone={aiConfigured ? 'success' : 'warning'}
            />
          </div>
          <p className="mt-1 text-xs text-slate-400">{statusMessage}</p>
        </div>

        <button
          type="button"
          onClick={toggleRecording}
          disabled={!speechSupported}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition ${
            listening
              ? 'animate-pulse bg-rose-500 text-white hover:bg-rose-400'
              : speechSupported
                ? 'bg-violet-500 text-slate-950 hover:bg-violet-400'
                : 'cursor-not-allowed border border-slate-800 bg-slate-950 text-slate-500'
          }`}
          title={
            speechSupported
              ? 'Start or stop browser speech-to-text'
              : 'Web Speech API unavailable in this browser; type below instead'
          }
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {listening ? 'Stop Recording' : speechSupported ? 'Start Voice Input' : 'Mic Unavailable'}
        </button>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
          <span>Spoken or typed update (habits, food, expenses, diary notes)</span>
          {transcript.trim() && (
            <button
              type="button"
              onClick={() => onChangeTranscript('')}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-300"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <textarea
          rows={4}
          placeholder="Tap 'Start Voice Input' or type naturally: e.g. 'Worked out today, ate a grilled chicken salad for lunch, spent $14.50 at Chipotle, mood 4/5'"
          value={transcript}
          onChange={(e) => onChangeTranscript(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
        />

        {interimText && (
          <p className="mt-1.5 text-xs italic text-violet-300">Listening: {interimText}...</p>
        )}
        {speechError && <p className="mt-1.5 text-xs text-rose-400">{speechError}</p>}
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-medium text-slate-500 uppercase">Try an example</p>
        <div className="flex flex-wrap gap-1.5">
          {VOICE_EXAMPLE_PROMPTS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeTranscript(sample)}
              className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-left text-[11px] text-slate-400 transition hover:border-violet-500/40 hover:text-slate-200"
            >
              Example {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={onOpenManualDraft}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
        >
          <PlusCircle className="h-3.5 w-3.5 text-slate-400" />
          Open Empty Confirmation Card
        </button>

        <button
          type="button"
          disabled={parsing || !transcript.trim()}
          onClick={onParse}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {parsing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {parsing ? 'Parsing...' : 'Parse into Confirmation Card'}
        </button>
      </div>
    </Card>
  );
}
