import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isQuizPassed } from "@/lib/domaintrain-workflow";
import { scoreScissorsDemoQuiz, scissorsDemoLessons, scissorsDemoQuiz } from "@/lib/domaintrain-scissors-demo";

export function DomainTrainScissorsDemo() {
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [passed, setPassed] = useState(false);
  const lessonRefs = useRef<Array<HTMLElement | null>>([]);
  const quizRef = useRef<HTMLElement | null>(null);
  const allLessonsComplete = scissorsDemoLessons.every((lesson) => completedLessons.includes(lesson.id));
  const completedSteps = completedLessons.length + (passed ? 1 : 0);
  const progressValue = Math.round((completedSteps / (scissorsDemoLessons.length + 1)) * 100);
  const currentQuestion = scissorsDemoQuiz[questionIndex];

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return;
        const lessonId = entry.target.dataset["lessonId"];
        if (!lessonId) return;
        setCompletedLessons((current) => current.includes(lessonId) ? current : [...current, lessonId]);
      });
    }, { threshold: 0.18, rootMargin: "-12% 0px -42% 0px" });

    lessonRefs.current.forEach((section) => {
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  function markLessonComplete(lessonId: string) {
    setCompletedLessons((current) => current.includes(lessonId) ? current : [...current, lessonId]);
  }

  function continueFromLesson(index: number) {
    const lesson = scissorsDemoLessons[index];
    if (!lesson) return;
    markLessonComplete(lesson.id);
    const nextLesson = scissorsDemoLessons[index + 1];
    if (nextLesson) {
      lessonRefs.current[index + 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submitQuiz() {
    const nextScore = scoreScissorsDemoQuiz(answers);
    setScore(nextScore);
    setPassed(isQuizPassed(nextScore));
  }

  function advanceQuestion() {
    if (questionIndex === scissorsDemoQuiz.length - 1) {
      submitQuiz();
      return;
    }
    setQuestionIndex((current) => current + 1);
  }

  function restartQuiz() {
    setAnswers({});
    setQuestionIndex(0);
    setScore(null);
    setPassed(false);
  }

  return (
    <div className="scissors-demo-page">
      <header className="scissors-demo-header">
        <div className="scissors-demo-header-inner">
          <Button asChild variant="ghost" size="sm">
            <Link to="/"><ArrowLeft size={15} /> Workspace</Link>
          </Button>
          <div className="scissors-demo-brand"><span className="scissors-demo-brand-mark"><ShieldCheck size={17} /></span><span>DomainTrain <small>COURSE DEMO</small></span></div>
          <span className="scissors-demo-version">VERSION 1.0</span>
        </div>
      </header>

      <div className="scissors-demo-progress" aria-label="Course progress">
        <div className="scissors-demo-progress-inner">
          <Progress value={progressValue} aria-label={`Course progress ${progressValue}%`} />
          <span>{completedSteps} of {scissorsDemoLessons.length + 1} steps · {progressValue}%</span>
        </div>
      </div>

      <main className="scissors-demo-shell">
        <section className="scissors-demo-heading">
          <div className="scissors-demo-eyebrow"><BookOpen size={14} /> HEALTHCARE · INSTRUMENT SAFETY</div>
          <h1>Safe handling of medical scissors</h1>
          <p>A short, practical introduction to selecting, carrying, passing, and caring for medical scissors.</p>
          <div className="scissors-demo-facts">
            <span><Clock3 size={14} /> About 5 minutes</span>
            <span><BookOpen size={14} /> 5 topics</span>
            <span><GraduationCap size={14} /> Final quiz · 80% to pass</span>
          </div>
          <Button onClick={() => lessonRefs.current[0]?.scrollIntoView({ behavior: "smooth", block: "start" })}>Begin course <ArrowRight size={15} /></Button>
        </section>

        <div className="scissors-demo-layout">
          <nav className="scissors-demo-outline" aria-label="Course topics">
            <div className="scissors-demo-outline-title">COURSE OUTLINE</div>
            {scissorsDemoLessons.map((lesson, index) => {
              const isComplete = completedLessons.includes(lesson.id);
              return (
                <a className={`scissors-demo-outline-item ${isComplete ? "scissors-demo-outline-item-done" : ""}`} href={`#${lesson.id}`} key={lesson.id}>
                  <span className="scissors-demo-outline-icon">{isComplete ? <Check size={13} /> : <Circle size={12} />}</span>
                  <span className="scissors-demo-outline-copy"><strong>{String(index + 1).padStart(2, "0")} · {lesson.title}</strong><small>{lesson.duration}</small></span>
                </a>
              );
            })}
            <a className={`scissors-demo-outline-item ${passed ? "scissors-demo-outline-item-done" : ""}`} href="#final-quiz">
              <span className="scissors-demo-outline-icon">{passed ? <Check size={13} /> : <Circle size={12} />}</span>
              <span className="scissors-demo-outline-copy"><strong>06 · Final quiz</strong><small>5 questions</small></span>
            </a>
          </nav>

          <div className="scissors-demo-lessons">
            {scissorsDemoLessons.map((lesson, index) => (
              <section
                className="scissors-demo-lesson"
                id={lesson.id}
                data-lesson-id={lesson.id}
                key={lesson.id}
                ref={(element) => { lessonRefs.current[index] = element; }}
              >
                <div className="scissors-demo-lesson-kicker">TOPIC {String(index + 1).padStart(2, "0")} / 05</div>
                <div className="scissors-demo-lesson-title-row">
                  <h2>{lesson.title}</h2>
                  <span className="scissors-demo-duration"><Clock3 size={13} /> {lesson.duration}</span>
                </div>

                {lesson.id === "introduction" && (
                  <>
                    <p className="scissors-demo-lead">Medical scissors are everyday instruments, but they still have sharp edges and must be handled deliberately. Small, consistent habits help protect staff, patients, and the integrity of the task.</p>
                    <div className="scissors-demo-callout"><ShieldCheck size={17} /><span><strong>Keep the local standard first.</strong> Follow your hospital’s handling, sterile-field, sharps, and reprocessing procedures, along with the manufacturer’s instructions.</span></div>
                    <p>By the end of this short course, you should be able to check that scissors are suitable for the task, handle and pass them safely, and respond appropriately to a damaged instrument.</p>
                  </>
                )}

                {lesson.id === "agenda" && (
                  <>
                    <p>We’ll move from a quick pre-use check to a safe handoff, then apply those steps to a realistic shift scenario.</p>
                    <ol className="scissors-demo-agenda">
                      <li><span>01</span><div><strong>Choose and inspect</strong><small>Match the instrument to the task and check its condition.</small></div></li>
                      <li><span>02</span><div><strong>Carry and pass</strong><small>Keep control of the closed blades and follow the handoff procedure.</small></div></li>
                      <li><span>03</span><div><strong>Use and care</strong><small>Keep the instrument in view and follow reprocessing instructions.</small></div></li>
                      <li><span>04</span><div><strong>Apply the steps</strong><small>Work through a hypothetical busy-shift example.</small></div></li>
                    </ol>
                  </>
                )}

                {lesson.id === "handling" && (
                  <>
                    <p>Before use, confirm the scissors are the right type for the task and are in the required clean or sterile state. Check the blades, pivot, and any lock. If anything is damaged, stiff, or loose, stop and follow the local process for taking it out of service.</p>
                    <ol className="scissors-demo-steps">
                      <li><span>1</span><div><strong>Prepare</strong><p>Perform hand hygiene and use the protective equipment required for the task.</p></div></li>
                      <li><span>2</span><div><strong>Keep control</strong><p>Carry scissors closed, with the points directed down and away. Keep them in view and place them securely when not in use.</p></div></li>
                      <li><span>3</span><div><strong>Pass deliberately</strong><p>Use a designated neutral zone when required. If direct handoff is permitted, announce the instrument and present it closed, handle-first, with the points away from the receiver.</p></div></li>
                    </ol>
                  </>
                )}

                {lesson.id === "dos-and-donts" && (
                  <div className="scissors-demo-do-dont">
                    <section className="scissors-demo-practice scissors-demo-practice-do">
                      <h3><CheckCircle2 size={16} /> Do</h3>
                      <ul>
                        <li>Choose the correct instrument and check its condition before use.</li>
                        <li>Keep scissors closed when carrying or passing them.</li>
                        <li>Use a neutral zone when required by the local procedure.</li>
                        <li>Follow the manufacturer’s instructions and hospital reprocessing protocol.</li>
                      </ul>
                    </section>
                    <section className="scissors-demo-practice scissors-demo-practice-dont">
                      <h3><Circle size={16} /> Don’t</h3>
                      <ul>
                        <li>Don’t point the tips toward yourself or another person.</li>
                        <li>Don’t pass open scissors or reach across a sterile field.</li>
                        <li>Don’t try to catch an instrument if it falls.</li>
                        <li>Don’t use a damaged pair or use scissors for an unintended task.</li>
                      </ul>
                    </section>
                  </div>
                )}

                {lesson.id === "scenario" && (
                  <>
                    <div className="scissors-demo-scenario-label">HYPOTHETICAL SCENARIO · NOT A REPORTED CASE</div>
                    <p className="scissors-demo-lead">During a busy dressing change, a nurse needs scissors while a colleague is preparing the work area.</p>
                    <p>Rather than reaching across the field, the nurse places the closed scissors in the agreed neutral zone. The colleague picks them up by the handle. Before use, they notice that the pivot feels loose, so they stop, set the instrument aside, and request a suitable replacement using the hospital’s process.</p>
                    <p className="scissors-demo-scenario-takeaway"><strong>What mattered:</strong> a planned handoff, a quick condition check, and stopping when the instrument did not feel right.</p>
                    <p className="scissors-demo-disclaimer">This is a fictional learning example, not a clinical case report. This course is an introduction and does not replace local competency training or clinical supervision.</p>
                    <figure className="scissors-demo-video">
                      <video controls playsInline preload="metadata" aria-label="Short illustrative video of a medical scissors handoff">
                        <source src="/domaintrain-medical-scissors-handoff.mp4" type="video/mp4" />
                        Your browser does not support embedded video.
                      </video>
                      <figcaption><span>10-SECOND VISUAL EXAMPLE</span><span>Illustrative only · confirm the correct handoff for your facility.</span></figcaption>
                    </figure>
                  </>
                )}

                <div className="scissors-demo-lesson-footer">
                  <span>{completedLessons.includes(lesson.id) ? <><CheckCircle2 size={14} /> Topic complete</> : <><Circle size={13} /> Topic in progress</>}</span>
                  <Button variant="outline" onClick={() => continueFromLesson(index)}>
                    {index === scissorsDemoLessons.length - 1 ? "Continue to final quiz" : "Next topic"}
                    <ArrowRight size={14} />
                  </Button>
                </div>
              </section>
            ))}

            <section className="scissors-demo-quiz" id="final-quiz" ref={quizRef}>
              <div className="scissors-demo-lesson-kicker">FINAL ASSESSMENT · 5 QUESTIONS</div>
              <h2>Check your understanding</h2>
              <p className="scissors-demo-quiz-intro">Answer all five questions. You need at least 80% to complete this demo course.</p>
              {!allLessonsComplete && (
                <div className="scissors-demo-quiz-locked"><ShieldCheck size={17} /><span>Complete all five topics to unlock the final quiz.</span></div>
              )}
              {allLessonsComplete && !passed && score === null && currentQuestion && (
                <div className="scissors-demo-quiz-panel">
                  <div className="scissors-demo-question-progress"><span>QUESTION {questionIndex + 1} OF {scissorsDemoQuiz.length}</span><Progress value={((questionIndex + 1) / scissorsDemoQuiz.length) * 100} aria-label={`Question ${questionIndex + 1} of ${scissorsDemoQuiz.length}`} /></div>
                  <fieldset className="scissors-demo-question">
                    <legend>{currentQuestion.question}</legend>
                    <RadioGroup
                      aria-label={currentQuestion.question}
                      value={answers[currentQuestion.id] === undefined ? "" : String(answers[currentQuestion.id])}
                      onValueChange={(value) => setAnswers((current) => ({ ...current, [currentQuestion.id]: Number(value) }))}
                    >
                      {currentQuestion.options.map((option, optionIndex) => (
                        <label className="scissors-demo-answer" key={option}>
                          <RadioGroupItem value={String(optionIndex)} />
                          <span>{option}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  </fieldset>
                  <div className="scissors-demo-quiz-actions">
                    {questionIndex > 0 && <Button variant="ghost" onClick={() => setQuestionIndex((current) => current - 1)}>Previous</Button>}
                    <Button disabled={answers[currentQuestion.id] === undefined} onClick={advanceQuestion}>
                      {questionIndex === scissorsDemoQuiz.length - 1 ? "Submit final quiz" : "Next question"}
                      <ArrowRight size={14} />
                    </Button>
                  </div>
                </div>
              )}
              {allLessonsComplete && score !== null && !passed && (
                <div className="scissors-demo-result scissors-demo-result-retry" role="status">
                  <div className="scissors-demo-result-icon"><Circle size={22} /></div>
                  <div><h3>Not quite yet · {score}%</h3><p>You need 80% to pass. Review the topics, then try the quiz again.</p></div>
                  <Button variant="outline" onClick={restartQuiz}><RotateCcw size={14} /> Retake quiz</Button>
                </div>
              )}
              {passed && (
                <div className="scissors-demo-completion" role="status">
                  <div className="scissors-demo-result-icon"><CheckCircle2 size={22} /></div>
                  <div className="scissors-demo-lesson-kicker">COURSE COMPLETE · VERSION 1.0</div>
                  <h3>Training complete</h3>
                  <p>You scored {score}%. This demo is marked complete and is ready to connect to certificate issuance in a production setup.</p>
                  <div className="scissors-demo-completion-actions">
                    <Button asChild variant="outline"><Link to="/"><ArrowLeft size={14} /> Back to workspace</Link></Button>
                    <Button variant="ghost" onClick={restartQuiz}><RotateCcw size={14} /> Try quiz again</Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}