import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, RotateCcw, User } from 'lucide-react';
import { Card, PageHeader, inputClass } from '@/components/ui';
import { usePublicStats } from '@/lib/usePublicStats';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'What is the RTE Act and what does it guarantee?',
  'How do I register a child on Shiksha Setu?',
  'What documents are needed for admission?',
  'Which government schemes can help my family?',
  'How long does verification take?',
];

const WELCOME =
  'Namaste! I am the Shiksha Setu assistant. I can explain government education schemes, registration steps, documents needed, and how our verification process works. Ask me anything — or pick a question below to get started.';

export default function Assistant() {
  const { stats } = usePublicStats();
  const registered = stats.reduce((a, r) => a + r.total, 0);
  const enrolled = stats.reduce((a, r) => a + r.enrolled, 0);
  const pending = stats.reduce((a, r) => a + r.pending, 0);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: WELCOME },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  function answer(question: string): string {
    const q = question.toLowerCase();

    if (/(rte|right to education)/.test(q)) {
      return 'The Right to Education (RTE) Act, 2009 guarantees every child in India aged 6 to 14 the right to free and compulsory education in a government or government-aided school. No child can be denied admission, charged a fee, or asked for proof that schools usually demand — even late admission must be accepted. Shiksha Setu uses the RTE Act as the legal foundation for every admission case we raise.';
    }
    if (/(register|registration|sign up|enroll.*setu|how.*(start|apply))/.test(q) && !/scheme/.test(q)) {
      return `Registering a child takes under two minutes: open the “Register Student” page, fill in the child's details (name, date of birth, gender, education status), the guardian's contact, and your district and village. After submitting, you receive a registration code like SS-2026-XXXX — save it to track the case. Currently ${registered} children are registered and ${pending} are waiting for verification. The team contacts the guardian within 3 working days.`;
    }
    if (/(document|certificate|paper|proof)/.test(q)) {
      return 'For admission you typically need: the child\'s birth certificate (if unavailable, the school must still admit the child and can help arrange an age declaration), the guardian\'s Aadhaar card, an address proof, and a transfer certificate if the child previously attended another school. Missing documents must never delay admission under RTE rules — Shiksha Setu volunteers help families arrange them while the child starts attending classes.';
    }
    if (/(scheme|schemes|scholarship|benefit|money|support|allowance)/.test(q)) {
      return 'Families can receive several forms of government support: free textbooks and uniforms under Samagra Shiksha, the Mid-Day Meal at school, scholarships for SC/ST/OBC and minority children, the PM POSHAN nutrition program, and bicycles in some states for girls moving to secondary school. Children with disabilities receive inclusive education support and aide services. All of these are free — no family ever pays.';
    }
    if (/(verif|approve|how long|status|track)/.test(q)) {
      return 'Verification usually takes 3 to 5 working days. An education officer reviews the registration, may visit the family, and marks the case as verified or rejected. Once verified, the case enters the admission pipeline: documents are collected, an application is filed with the nearest government school, and the child is admitted and enrolled. You can follow each stage on the “Admission Tracking” page using the registration code.';
    }
    if (/(stats|statistics|district|data|how many|number)/.test(q)) {
      return `Here is the current platform snapshot: ${registered} children registered across the districts we serve, ${pending} awaiting verification, and ${enrolled} already enrolled and attending school. Open the “District Statistics” page to compare districts and see which areas need the most help.`;
    }
    if (/(age|year|old|eligible|criteria)/.test(q)) {
      return 'Shiksha Setu serves children aged 3 to 18. Children aged 6 to 14 fall under the RTE Act\'s guarantee of free schooling. Children aged 15 to 18 are guided toward secondary education through open schooling and scholarship programs. Children younger than 6 are connected with Anganwadi pre-school centers.';
    }
    if (/(girl|girls|daughter)/.test(q)) {
      return 'Educating girls is one of our top priorities. Girls receive the same free admission guarantee under RTE, plus targeted support: uniform and bicycle schemes in many states, scholarships for secondary education, and extra follow-up by our volunteers to prevent dropout after Class 8. You can see girls-versus-boys figures for every district on the statistics page.';
    }
    if (/(disab|special|disabilt|disab)/.test(q) || /special needs/.test(q)) {
      return 'Children with disabilities have full rights to inclusive education. Government schools must provide support such as resource teachers, accessible classrooms, and home-based education for children who cannot travel. Register the child normally and mention the special needs field — the verification team prioritises these cases and connects the family with the district\'s inclusive education Cell.';
    }
    if (/(hello|hi|hey|namaste|help|what can you)/.test(q)) {
      return 'Hello! I can help with: registering a child, understanding the RTE Act, documents needed for admission, government schemes and scholarships, verification timelines, and platform statistics. What would you like to know?';
    }
    return 'Thank you for your question. I can give detailed answers on registration steps, the RTE Act, documents for admission, government schemes, verification timelines, and district statistics. Could you rephrase your question around one of those topics? For anything outside these areas, please call the toll-free helpline 1800-123-4567.';
  }

  function send(text: string) {
    const question = text.trim();
    if (!question || typing) return;
    setMessages((m) => [...m, { role: 'user', content: question }]);
    setInput('');
    setTyping(true);
    const reply = answer(question);
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
      setTyping(false);
    }, 600);
  }

  function reset() {
    setMessages([{ role: 'assistant', content: WELCOME }]);
    setInput('');
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="AI Assistant"
        subtitle="Demo data. Ask anything about government education schemes, registration, documents, or how Shiksha Setu works. The assistant replies instantly, in simple language."
      />

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-white">Setu Assistant</p>
              <p className="text-xs text-blue-100">Online · answers instantly</p>
            </div>
          </div>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset chat
          </button>
        </div>

        <div ref={scrollRef} className="h-[28rem] sm:h-[30rem] space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.role === 'assistant' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {m.role === 'assistant' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </span>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'assistant'
                    ? 'bg-slate-100 text-slate-800 rounded-tl-sm'
                    : 'bg-blue-600 text-white rounded-tr-sm'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <Bot className="h-4 w-4" />
              </span>
              <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3">
                <span className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="shrink-0 rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-50"
              >
                <Sparkles className="mr-1 inline h-3 w-3" />
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="mt-1 flex gap-2"
          >
            <input
              className={inputClass}
              placeholder="Type your question…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </Card>

      <p className="mt-4 text-center text-xs text-slate-400">
        The assistant provides general guidance. For official case support, call the helpline at
        1800-123-4567.
      </p>
    </div>
  );
}
