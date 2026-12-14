# Medical Scissors Safety Demo

## Goal
Create a short, presentation-ready hospital training on safe handling of medical scissors, using the existing DomainTrain prototype and its 80% passing rule.

## What to build
- Add an easy-to-open demo course for hospital presentations, with an introduction, agenda, practical handling guidance, do/don'ts, a clearly labeled hypothetical scenario, and a short video segment.
- Let a viewer mark each lesson complete by moving to the next section or scrolling through it; show course progress and a final interactive quiz.
- Show a clear pass/completion result and certificate-ready state after the learner reaches 80% or higher.
- Keep all content and progress in the existing browser-only prototype; no real patient information or backend services.

## Technical approach
- Follow the existing DomainTrain design and shared local mock-state patterns.
- Add the demo as a focused learner experience that is reachable from the workspace without disrupting existing role workflows.
- Keep clinical guidance general and include a reminder to follow facility policy and manufacturer instructions.

## Verification
- Run focused course/workflow tests and the existing routing tests.
- Verify starting the demo, lesson progress, quiz scoring, and completion in the live preview, including a narrow screen.
