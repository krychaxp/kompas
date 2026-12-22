'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface OpenTextInputProps {
  value: string;
  placeholder: string;
  minLength: number;
  optional?: boolean;
  onChange: (text: string) => void;
  onSubmitShortcut?: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike | undefined;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

const noopSubscribe = () => () => {};
const getSpeechSupportedClient = () => getSpeechRecognitionCtor() !== null;
const getSpeechSupportedServer = () => false;

export function OpenTextInput({
  value,
  placeholder,
  minLength,
  optional = false,
  onChange,
  onSubmitShortcut,
}: OpenTextInputProps) {
  const speechSupported = useSyncExternalStore(
    noopSubscribe,
    getSpeechSupportedClient,
    getSpeechSupportedServer
  );
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const latestValueRef = useRef(value);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const trimmedLength = value.trim().length;
  const remainingChars = Math.max(0, minLength - trimmedLength);
  const meetsMinimum = optional || trimmedLength >= minLength;

  function toggleVoice() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = 'pl-PL';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const first = res?.[0];
        if (first && first.transcript) {
          parts.push(first.transcript.trim());
        }
      }
      const spoken = parts.join(' ').trim();
      if (spoken.length > 0) {
        const current = latestValueRef.current.trim();
        onChange(current.length > 0 ? `${current} ${spoken}` : spoken);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (
              (e.metaKey || e.ctrlKey) &&
              e.key === 'Enter' &&
              onSubmitShortcut
            ) {
              e.preventDefault();
              onSubmitShortcut();
            }
          }}
          rows={5}
          placeholder={placeholder}
          className="border-line-strong bg-surface text-ink placeholder:text-ink-subtle/80 focus:border-accent w-full resize-y rounded-2xl border p-4 text-sm leading-relaxed focus:outline-none sm:text-base"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono text-xs">
          {optional && trimmedLength === 0 ? (
            <span className="text-ink-subtle">
              Opcjonalne — możesz napisać lub kliknąć „Pomiń”
            </span>
          ) : (
            <span className={meetsMinimum ? 'text-sage' : 'text-ink-subtle'}>
              {meetsMinimum
                ? `Gotowe (${trimmedLength} zn.)`
                : `Jeszcze min. ${remainingChars} zn. (im konkretniej, tym trafniejszy werdykt)`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {speechSupported ? (
            <button
              type="button"
              onClick={toggleVoice}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                isListening
                  ? 'border-danger bg-danger-soft text-danger'
                  : 'border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-3.5 w-3.5" />
                  Zatrzymaj dyktowanie
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" />
                  Podyktuj głosowo
                </>
              )}
            </button>
          ) : null}
          <span className="text-ink-subtle hidden font-mono text-[11px] sm:inline">
            Ctrl + Enter → dalej
          </span>
        </div>
      </div>
    </div>
  );
}
