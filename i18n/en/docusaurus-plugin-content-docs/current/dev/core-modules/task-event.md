---
title: "Task system and event bus (fclcore/task & event)"
sidebar_label: "Task system and event bus (fclcore/task & event)"
---

# Task system and event bus (fclcore/task & event)

<cite>

**Files referenced in this document**   
- [Task.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java)
- [TaskExecutor.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskExecutor.java)
- [AsyncTaskExecutor.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java)
- [Schedulers.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Schedulers.java)
- [FetchTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/FetchTask.java)
- [FileDownloadTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/FileDownloadTask.java)
- [TaskEvent.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskEvent.java)
- [TaskListener.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskListener.java)
- [EventBus.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java)
- [EventManager.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java)
- [Event.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/Event.java)
- [EventPriority.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventPriority.java)
- [MaintainTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java)
- [TaskDialog.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java)
- [01-fclcore-task-event-launch.md](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md)

</cite>

## Contents

1. [Introduction](#introduction)
2. [Package structure and responsibility split](#package-structure-and-responsibility-split)
3. [Task abstract base class contract](#task-abstract-base-class-contract)
4. [TaskExecutor thread pool scheduling and cancellation semantics](#taskexecutor-thread-pool-scheduling-and-cancellation-semantics)
5. [EventBus event dispatch mechanism](#eventbus-event-dispatch-mechanism)
6. [TaskDialog six-stage state machine](#taskdialog-six-stage-state-machine)
7. [Typical tasks chained into the launch flow](#typical-tasks-chained-into-the-launch-flow)
8. [Combined usage patterns of Task and Event](#combined-usage-patterns-of-task-and-event)
9. [Dependency analysis](#dependency-analysis)
10. [Common issue troubleshooting guide](#common-issue-troubleshooting-guide)
11. [Conclusion](#conclusion)

## Introduction

The task system and event bus of FoldCraft Launcher live in the two core packages `task/` and `event/` under `com.tungsten.fclcore`. The design goal of this system is explicit: use a unified asynchronous task DAG (directed acyclic graph) model to orchestrate time-consuming operations such as game version maintenance, asset download, mod scanning, login validation and command line generation, while broadcasting execution results to the UI, the cache layer and business listeners through a lightweight synchronous event bus.

Note in particular that this is a system ported from HMCL and adapted for Android. The source-reading material "fclcore: task / event / launch packages" already points out its essence: a "DAG task orchestration framework based on dependency/dependent relationships", adopting three design patterns: template method, combinator and director. On that basis, this document focuses on the six dimensions required by the documentation goal: the Task contract, the task executor, the event bus, the TaskDialog state machine, typical task chaining and common pitfall troubleshooting.

[This section does not analyze specific source lines directly, so no chapter sources are attached]

## Package structure and responsibility split

```mermaid
graph TB
    subgraph "task package"
        Task["Task<T><br/>abstract task base class"]
        Executor["TaskExecutor<br/>abstract executor"]
        Async["AsyncTaskExecutor<br/>default executor implementation"]
        Sched["Schedulers<br/>scheduler factory"]
        Fetch["FetchTask<br/>network fetch base class"]
        Fd["FileDownloadTask<br/>file download implementation"]
        Listener["TaskListener<br/>lifecycle callbacks"]
        TEvent["TaskEvent<br/>single task completion event"]
    end

    subgraph "event package"
        EBus["EventBus<br/>global event channel"]
        EMgr["EventManager<br/>ordered dispatch by priority"]
        Evt["Event<br/>event object"]
        Pri["EventPriority<br/>HIGHEST→LOWEST"]
    end

    subgraph "business and UI"
        MT["MaintainTask"]
        TD["TaskDialog<br/>UI presentation layer"]
    end

    Task --> Listener
    Task --> TEvent
    Task --> Sched
    Executor --> Task
    Async --> Executor
    Fetch --> Task
    Fd --> Fetch
    EBus --> EMgr
    EMgr --> Pri
    TD --> Executor
    TD --> Listener
    MT --> Task
    EBus --> Fd
```

**Diagram sources**
- [Task.java:1-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L300)
- [TaskExecutor.java:1-76](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskExecutor.java#L1-L76)
- [AsyncTaskExecutor.java:1-346](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L1-L346)
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)
- [EventManager.java:1-92](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L1-L92)
- [TaskDialog.java:1-244](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L1-L244)

The task package is responsible for "which thread runs what" and "how subtasks are ordered", while the event package is responsible for "who gets notified". Both share the `Logging` output channel: `TaskExecutor` records the task lifecycle with `java.util.logging.Level.FINE/SEVERE`, whereas `EventBus.fireEvent` downgrades the log level of every event from the default INFO to FINE, because high-frequency events would otherwise flood the log.

**Chapter sources**
- [Task.java:1-300](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L300)
- [AsyncTaskExecutor.java:1-346](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L1-L346)
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)

## Task abstract base class contract

### Lifecycle hooks and semantics

The skeleton of Task is a standard template method sequence: `preExecute()` → iterate `getDependents()` → `execute()` → iterate `getDependencies()` → `postExecute()` → fire the `onDone` event. Subclasses should only override `execute()`; everything else is an optional override point, and an un-overridden `doPreExecute() / doPostExecute()` returns false, meaning the corresponding stage is skipped.

| Hook | Invocation timing | Thread | Cancellation check location |
|---|---|---|---|
| `preExecute()` | After all dependents succeed, before `execute()` | `task.getExecutor()` | Called after the outer CF chain wraps it with `runAsync(..., executor)` |
| `execute()` | Main workload | `task.getExecutor()` | Should actively call `isCancelled()` in loops and at blocking points |
| `postExecute()` | After all dependencies finish | `task.getExecutor()` | Same as above |
| `onDone` event | End of the success or failure path | The thread completing this Task | The event itself is not cancelable and is only used for notification |

`Task.run()` provides a synchronous direct-run path: it executes dependents, execute and dependencies in turn, then fires a single `TaskEvent(this, this, false)` and returns the result. This path does not go through AsyncTaskExecutor, so it never triggers `TaskListener` and only goes through `onDone`; it is mutually exclusive with the asynchronous execution path — the executor calls `task.execute()` directly.

**Chapter sources**
- [Task.java:160-260](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L160-L260)
- [Task.java:380-430](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L380-L430)

### Mutability semantics of isCancelled

Cancellation is not implemented by adding `volatile` to a field, but is delegated to a `Supplier<Boolean>`:

- Task holds a private field `cancelled` of type `Supplier<Boolean>`, initially null.
- `AsyncTaskExecutor` calls `setCancelled(this::isCancelled)` before executing each task, injecting the task's own way of judging into the executor.
- The evaluation order of `Task.isCancelled()` is: first check `Thread.interrupted()`, and once the flag is set immediately clear the interrupt flag and return true; otherwise fall back to `cancelled.get()`.
- On the executor side, `TaskExecutor.cancelled` is an `AtomicBoolean`; once `cancel()` sets it to true it is exposed again through the Supplier injected above.

The real cross-thread visibility guarantee therefore comes from two points: the `AtomicBoolean`, and re-invoking the `Supplier` on every read instead of reading a value copied once. This is the key to "cooperative cancellation" — a task only responds to `cancel()` if it polls actively; long-blocking I/O that is not on an `isCancelled()` branch can only rely on the outer layer throwing `CancellationException`.

**Chapter sources**
- [Task.java:60-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L60-L95)
- [TaskExecutor.java:20-35](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskExecutor.java#L20-L35)
- [AsyncTaskExecutor.java:300-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L300-L320)

### Executor assignment and default threads

The default value of Task's `executor` is `Schedulers.defaultScheduler()`, i.e. `ForkJoinPool.commonPool()`; `FetchTask` explicitly sets it to the dedicated static Download thread pool at construction. This means:

- The `execute()/preExecute()/postExecute()` of ordinary tasks run on commonPool by default.
- Subtasks created by the combinators thenApplyAsync / thenRunAsync / composeAsync / supplyAsync also land on commonPool when no executor is specified.
- FetchTask and its subclasses (GetTask, FileDownloadTask) run on the separate Download pool, so that IO tasks do not drag down CPU-bound tasks.

Progress and message property updates do not go through these executors: `updateProgress` is merged and forwarded to the Android main thread through `InvocationDispatcher.runOn(Schedulers.androidUIThread(), ...)`, and `updateProgress(double)` has a built-in 1000ms throttle (`getProgressInterval()` can be overridden), while `messageProperty` is posted to the main thread on every emission.

**Chapter sources**
- [Task.java:100-140](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L100-L140)
- [Task.java:270-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L270-L330)
- [Schedulers.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Schedulers.java)

## TaskExecutor thread pool scheduling and cancellation semantics

### Abstract contract

TaskExecutor is a thin abstraction layer holding four key members:

| Field | Type | Purpose |
|---|---|---|
| `firstTask` | `Task<?>` | The root task; hints are also extracted from it when building the stages list |
| `taskListeners` | `ArrayList<TaskListener>` | Unified callbacks registered on the whole task chain |
| `totTask` | `AtomicInteger` | Total number of enqueued tasks, used by the UI to display the number currently pending |
| `cancelled` | `AtomicBoolean` | Cancellation flag, set by `cancel()` |

Besides the three abstract methods `start()` / `test()` / `cancel()`, the public interface also offers `addTaskListener`, `removeTaskListener`, `getException()` (null when cancelled), `getTaskCount()` and `getStages()`.

**Chapter sources**
- [TaskExecutor.java:1-76](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskExecutor.java#L1-L76)

### Asynchronous execution pipeline

The behavior of `AsyncTaskExecutor.start()` can be summarized in four steps:

1. Fire `onStart` on all `taskListeners`.
2. Call `executeTasks(null, {firstTask})` to build the `CompletableFuture` pipeline.
3. Determine whether success is true through `thenApplyAsync`: when it is not, log a WARNING and hand the RuntimeException (excluding CancellationException, JsonParseException and RejectedExecutionException) to the static `uncaughtExceptionHandler`.
4. Finally call `onStop(success, this)` on every listener; the outermost `exceptionally` is handed to `Lang.handleUncaughtException`.

The core pipeline of the internal `executeNormalTask` is as follows:

```mermaid
flowchart TD
    A["Enter executeNormalTask"] --> B["checkCancellation<br/>inject cancelled Supplier"]
    B --> C["state=READY<br/>inherit stage"]
    C --> D["register propertiesChanged notification"]
    D --> E{"doPreExecute ?"}
    E -->|"Yes"| P["run preExecute on task.executor"]
    E -->|"No"| Deps["run getDependents"]
    P --> Deps
    Deps --> DS{"dependents succeeded?"}
    DS -->|"Yes"| SetDS["setDependentsSucceeded"]
    DS -->|"No"| ReDT["rethrow and do not call execute"]
    SetDS --> Run["run execute on task.executor"]
    Run --> EXE["state=EXECUTED"]
    EXE --> Dep["run getDependencies"]
    Dep --> DP{"dependencies succeeded?"}
    DP -->|"No"| LogFail["severe log + setException"]
    DP -->|"Yes"| PostEx["postExecute as needed"]
    LogFail --> RC{"isRelyingOnDependencies ?"}
    RC -->|"Yes"| Rethrow["rethrow and fail"]
    RC -->|"No"| CancelChk["checkCancellation"]
    PostEx --> CancelChk
    CancelChk --> OnDone["fireEvent(TaskEvent,fail=false)<br/>onFinished<br/>state=SUCCEEDED"]
    Rethrow --> FinErr["setException + onDone(failed=true)<br/>onFailed + state=FAILED"]
    OnDone --> End(["End"])
    FinErr --> End
```

**Diagram sources**
- [AsyncTaskExecutor.java:220-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L220-L320)

Several easily overlooked but critical details:

- **Whether a dependent failure blocks execute**: this depends on the return value of `isRelyingOnDependents()`. It is true by default; tasks created by `withComposeAsync / withRunAsync` set it to false, meaning execution continues even when predecessors fail.
- **Whether postExecute still runs after a dependency failure**: when dependencies fail, `executeNormalTask` writes a severe log and records the exception; `postExecute` is still executed once even though a dependency exception exists, and a later thenApplyAsync then decides whether to rethrow based on `isRelyingOnDependencies()`.
- **Order of the onDone event and listener callbacks**: on the normal path it is onDone → onFinished → SUCCEEDED; on the exception path it is onDone(failed=true) → onFailed → FAILED → then propagated outward as a CompletionException. Cancellation also goes through onFailed, but the log message is "Task aborted".
- **InterruptedException normalization**: `convertInterruptedException` wraps InterruptedException into CancellationException, so that the failure branch of `whenComplete` can recognize a cancellation.

**Chapter sources**
- [AsyncTaskExecutor.java:40-90](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L40-L90)
- [AsyncTaskExecutor.java:220-340](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L220-L340)

### CompletableFutureTask bridging

For tasks implementing `CompletableFutureTask`, `AsyncTaskExecutor` takes the `executeCompletableFutureTask` path. It maps `one(subtask)` to `executeTask` and `all(tasks)` to `executeTasksExceptionally`, so that CF-style APIs can join the same DAG. A notable characteristic of this path is that onReady and onRunning are **fired twice in a row**, compensating for the visual gap of never actually going through the `preExecute` pipeline.

**Chapter sources**
- [AsyncTaskExecutor.java:130-220](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L130-L220)

## EventBus event dispatch mechanism

### Registration and subscription timing

`EventBus` is a true static singleton with a single internal `ConcurrentHashMap<Class<?>, EventManager<?>>`:

- `channel(clazz)` is lazily loaded and creates a new `EventManager` when none exists.
- `fireEvent(obj)` uses `obj.getClass()` for exact type matching and **does not match parent class hierarchies**. In other words, if you fire a parent-type object on a channel, subclass subscribers will not receive it.
- Every event is first written to `Logging.LOG.fine(...)` and then dispatched to the corresponding `EventManager`.

The typical subscription pattern is to obtain the channel first and then `register` / `registerWeak`; the publisher only has to make sure the object class matches the channel class.

**Chapter sources**
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)

### Dispatch model: synchronous callbacks on the caller thread

`EventManager.fireEvent(T event)` is `synchronized`; it follows the order of `EventPriority.values()` from top to bottom, calling `handler.accept(event)` one by one within each priority in insertion order. The `EventPriority` enum order is HIGHEST → HIGH → NORMAL → LOW → LOWEST, so the highest-priority handler runs first.

Important constraints:

- **There is no thread switching at all**. All handlers run synchronously on the caller thread; `EventBus` accepts no Executor parameter and has no background thread model.
- If a handler performs a long network request or blocking disk access, it directly slows down the return of the upstream `fireEvent` and can even stall the whole event publisher.
- Because the map lazily creates channels with `computeIfAbsent`, the first `fireEvent` creates the `EventManager`, at which point there is not yet any concurrency risk.

**Chapter sources**
- [EventManager.java:1-92](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L1-L92)

### Priority, adjudication and Result

Only events whose `Event.hasResult()` is true may set a Result (DENY / DEFAULT / ALLOW). After all handlers have run, `EventManager.fireEvent` returns the last value passed to setResult if the event carries a result, and DEFAULT otherwise.

This mechanism is used by `GameJsonParseFailedEvent`, `RemoveVersionEvent` and `RenameVersionEvent`: when parsing fails, listeners are allowed to repair it and then set the result to ALLOW, bypassing the default failure branch.

**Chapter sources**
- [Event.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/Event.java)
- [EventManager.java:50-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L50-L70)

### Weak reference reclamation and self-removal pitfall of registerWeak

`registerWeak` wraps the consumer in the inner class `WeakListener`, whose reference is a weak reference. When `WeakListener.accept` finds `ref.get() == null`, it lazily calls `unregister(this)`.

The known defect comes from the code comments: `WeakListener` and the original consumer are not the same instance, so an external `unregister(consumer)` **cannot remove the weak registration** because the equality check on the collection fails. The UI layer therefore maintains an extra strong-reference container (such as ManageUI's listenerHolder) to avoid premature reclamation, or cleans up centrally when the dialog is dismissed.

**Chapter sources**
- [EventManager.java:40-92](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L40-L92)

## TaskDialog six-stage state machine

TaskDialog is the UI entry point of the task system and exposes two driving modes: **executor binding mode** and **pure display mode**. The latter pre-generates the stage rows through `setStages(List<String>)` and then lets an external coroutine call `beginStage`, `succeedStage` and `failStage` to drive the state transitions.

```mermaid
stateDiagram-v2
    [*] --> Maintain : "MaintainTask starts"
    Maintain --> ScanMods : "maintenance done"
    ScanMods --> CheckVersion : "scan done"
    CheckVersion --> IntegrityCheckOrLogin : "version check done"
    IntegrityCheckOrLogin --> GenerateCommandLine : "integrity check or login passed"
    GenerateCommandLine --> Confirm : "command line generated"
    Confirm --> Running : "confirm clicked"
    Running --> Completed : "task finished"
    Running --> Aborted : "user cancelled"
    Aborted --> Completed : "dialog closed"
    Confirm --> Aborted : "cancel clicked"
    AllBranches --> [*]
```

The constraints of each of the six stages are as follows:

| Stage | Meaning | Cancelable | Rollback | Retryable |
|---|---|---|---|---|
| maintain | Fix the main class and tweak configuration to fit OptiFine/Forge/CpwModLauncher | Supported; the UI close can be aborted in `onFailed` | Cannot automatically fall back to the previous stage | Controlled by the upper layer |
| scanMods | Full scan of mod metadata | Supported | Scan results are usually idempotent | Supported |
| checkVersion | Verify that the selected version is usable | Supported | Can switch to another version | Supported |
| integrityCheck/login | Verify asset integrity or complete account login | Supported | A login failure requires the user to re-enter credentials | A login failure should trigger a re-login rather than a repeated download |
| generateCommandLine | Assemble JVM and system arguments | Supported | On argument errors, go back to checkVersion to correct them | Not supported |
| confirm + execute | Confirm and start the final task chain | Cancelling after confirmation = `executor.cancel()` + callback `TaskCancellationAction` | Cancelling means exiting | — |

The cancellation implementation of TaskDialog is concentrated in `onClick(View view)`: if the cancel button was clicked, it calls `Optional.ofNullable(executor).ifPresent(TaskExecutor::cancel)`, then immediately executes `onCancel.getCancellationAction().accept(this)` and `dismiss()`. `TaskCancellationAction` is therefore the "business cleanup action after executor cancellation", for example closing download pipelines or releasing temporary resources.

In addition, TaskDialog binds the `messageProperty` of every running task to the log area through `messageUpdateListener` and unbinds it in `onFinished`. `setExecutor(executor, autoClose)` removes `autoCloseListener` and `messageUpdateListener` before replacing the old executor, avoiding duplicate registration when attaching multiple times. On dialog `dismiss` it also clears `messageListeners` and calls `taskListPane.release()`, preventing the whole View tree from leaking.

**Chapter sources**
- [TaskDialog.java:1-244](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L1-L244)

## Typical tasks chained into the launch flow

### MaintainTask: version maintenance entry point

`MaintainTask` extends `Task<Version>`; its constructor requires the passed `Version` to carry no `inheritsFrom`, otherwise it throws `IllegalArgumentException("MaintainTask requires independent game version")`. Its `execute()` merely passes the result of the static method `maintain(repository, version)` to `setResult`.

The main branch logic of `maintain` picks a different maintenance strategy according to `version.resolve(null).getMainClass()`: LaunchWrapper → OptiFine/LiteLoader adjustment; CpwMod launcher → Forge 1.13+; Bootstrap launcher → Forge 1.17; everything else takes the Vanilla branch. It also handles a historical compatibility point afterwards: if the first library is a specific version of `org.glavo:log4j-patch(1.0)` and carries no download information, it is removed from the library list.

```mermaid
sequenceDiagram
    participant Host as "upper-layer coroutine"
    participant Dialog as "TaskDialog"
    participant Exec as "AsyncTaskExecutor"
    participant MT as "MaintainTask"

    Host->>MT: new MaintainTask(repository, version)
    Host->>Exec: new AsyncTaskExecutor(MT).start()
    Exec->>Exec: listeners.onStart()
    Exec->>MT: setCancelled + state=READY + onReady
    Exec->>MT: preExecute (skipped)
    Exec->>MT: execute()
    MT->>Host: setResult(version)
    Exec->>Exec: onFinished + state=SUCCEEDED
    Exec->>Exec: listeners.onStop(true, executor)
```

**Diagram sources**
- [MaintainTask.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java#L1-L200)
- [AsyncTaskExecutor.java:220-320](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L220-L320)

**Chapter sources**
- [MaintainTask.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java#L1-L200)

### Other typical task classes

| Task class | Responsibility | Integration point with Task |
|---|---|---|
| MaintainTask | Modify the main class/tweak and part of the library metadata | Directly `setResult(maintain(...))`, with no dependency on other tasks |
| ScanModsTask | Scan mod metadata and cache the result | Usually needs `thenAcceptAsync` or `whenComplete` to report progress |
| DownloadTask / FileDownloadTask | Downloads with resumable download, three-state ETag validation and checksum persisted to disk | `shouldCheckETag` decides between CACHED and reconnecting; `Context.close` performs `IntegrityCheckHandler` + atomic move |
| LoginTask | Account login / session refresh | Often one link of the `checkVersion` → `integrityCheck/login` → `generateCommandLine` chain |
| GameDownloadTask / VersionJsonDownloadTask | Version JSON and assets download | Based on the URL serial + retry structure of `FetchTask` |
| GameAssetIndexDownloadTask | Asset index download | Same as above |
| GameLibrariesTask | Third-party library download | At the same level as GameDownloadTask, finally converging into the install task |
| CleanroomInstallTask / FabricInstallTask / ForgeInstallTask | Installation of the various mod loader environments | Mostly subtasks in the `dependencies` collection |

These tasks are generally chained with `thenComposeAsync` or `withComposeAsync`: the former requires the predecessor to succeed before continuing, while the latter continues even when the predecessor fails (suitable for non-hard-dependency steps such as cleanup, finalization and supplementary reporting).

**Chapter sources**
- [FetchTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/FetchTask.java)
- [FileDownloadTask.java](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/FileDownloadTask.java)
- [Task.java:760-890](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L760-L890)

## Combined usage patterns of Task and Event

The common idiom of this system is: "Task handles execution, Event handles notification".

- **Task side**: a task does not need to know that the UI exists; it only has to call `updateProgress` / `updateMessage` in `execute()` and pass the result out through `setResult`.
- **Event side**: state changes that need broadcasting (such as version refresh, parse failure, version deletion/rename) are fired on the channels of `EventBus.EVENT_BUS`.
- **UI side**: `TaskDialog` subscribes to both — `TaskListener` for the lifecycle and `EventBus` for business events.

Two typical combination paths:

1. **Download progress panel**: `FetchTask` internally maintains its own `EventBus` plus a global atomic accumulator, and a resident timer dispatches `SpeedEvent` every second; `TaskDialog` subscribes with `registerWeak` at construction, converts the units and updates `speedView` on the main thread. This both uses `registerWeak` to prevent leaks and switches to the main thread.
2. **Version list refresh**: resource change points such as `DefaultGameRepository` fire `RefreshedVersionsEvent` on the `EventBus`; the UI layer `register`s at a suitable lifecycle point and re-fetches the list upon receiving it.

The boundary between `TaskEvent` and the global `EventBus` is equally clear: it is fired on each task's own `EventManager<TaskEvent>`, not on a one-stop channel of the global bus. Therefore, if `TaskDialog` wants to listen for the completion of a single task, it should take `task.onDone()` rather than registering a global event.

```mermaid
graph LR
    Task["Task.execute"] --> Progress["updateProgress / updateMessage"]
    Task --> Result["setResult"]
    Task --> Done["onDone.fireEvent(TaskEvent)"]
    Fetch["FetchTask"] --> Speed["EventBus.speedEvent"]
    Repo["resource change point"] --> Global["EventBus.EVENT_BUS"]
    Dialog["TaskDialog"] --> DL["download speed WeakListener"]
    Dialog --> EV["business event subscriber"]
```

**Diagram sources**
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)
- [TaskDialog.java:120-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L120-L160)
- [Task.java:40-60](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L40-L60)

**Chapter sources**
- [TaskDialog.java:1-244](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L1-L244)
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)

## Dependency analysis

```mermaid
classDiagram
    class Task~T~ {
        -EventManager onDone
        -TaskSignificance significance
        -Supplier cancelled
        -String stage
        -TaskState state
        -Exception exception
        -Executor executor
        -boolean dependentsSucceeded
        -boolean dependenciesSucceeded
        +execute() void
        +preExecute() void
        +postExecute() void
        +getDependents() Collection
        +getDependencies() Collection
        +run() T
        +thenApplyAsync(fn) Task
        +thenComposeAsync(fn) Task
        +withRunAsync(action) Task
        +whenComplete(action) Task
        +start() void
        +test() boolean
    }

    class TaskExecutor {
        #Task firstTask
        #List taskListeners
        AtomicInteger totTask
        AtomicBoolean cancelled
        Exception exception
        +start() TaskExecutor
        +test() boolean
        +cancel() void
        +isCancelled() boolean
    }

    class AsyncTaskExecutor {
        -CompletableFuture future
        +start() TaskExecutor
        +test() boolean
        +cancel() void
        -executeNormalTask(parent, task)
        -executeCompletableFutureTask(parent, task)
        -checkCancellation() void
    }

    class Schedulers {
        +io() Executor
        +androidUIThread() Executor
        +defaultScheduler() Executor
        +shutdown() void
    }

    class FetchTask {
        +execute() void
        +shouldCheckETag() int
    }

    class FileDownloadTask {
        +Context close() void
        +shouldCheckETag() int
    }

    class EventBus {
        -ConcurrentHashMap events
        +channel(clazz) EventManager
        +fireEvent(event) Event.Result
        +EVENT_BUS EventBus
    }

    class EventManager {
        +register(consumer) void
        +registerWeak(consumer) Consumer
        +fireEvent(event) Result
        +unregister(consumer) void
    }

    class Event {
        +hasResult() boolean
        +setResult(Result) void
        +isCancelable() boolean
    }

    class MaintainTask {
        +execute() void
        +maintain(repo, ver) Version
    }

    class TaskDialog {
        +setExecutor(executor) void
        +setStages(stages) void
        +beginStage(stage) void
        +succeedStage(stage) void
        +failStage(stage) void
    }

    AsyncTaskExecutor --|> TaskExecutor
    FetchTask --|> Task
    FileDownloadTask --|> FetchTask
    MaintainTask --|> Task
    TaskDialog --> TaskExecutor : "holds and listens"
    EventManager --> Event : "manages"
    EventBus --> EventManager : "lazily created per class"
    AsyncTaskExecutor ..> Schedulers : "uses by default"
    Task ..> EventManager : "onDone"
```

**Diagram sources**
- [Task.java:1-1144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L1144)
- [TaskExecutor.java:1-76](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/TaskExecutor.java#L1-L76)
- [AsyncTaskExecutor.java:1-346](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L1-L346)
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)
- [EventManager.java:1-92](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L1-L92)
- [MaintainTask.java:1-200](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/download/MaintainTask.java#L1-L200)
- [TaskDialog.java:1-244](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L1-L244)

In terms of coupling, the task package is relatively cohesive infrastructure: Task depends on the `EventManager` of event, but the event package does not depend on task. The UI layer consumes both, forming the only convergence point. External business code should organize flows as task chains as much as possible, and only go through EventBus where true "one-to-many broadcasting" is needed.

**Chapter sources**
- [Task.java:1-1144](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L1-L1144)
- [EventBus.java:1-42](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventBus.java#L1-L42)
- [TaskDialog.java:1-244](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fcl/ui/TaskDialog.java#L1-L244)

## Common issue troubleshooting guide

### Task reclaimed by GC too early

**Symptom**: the follow-up tasks of `thenComposeAsync` / `thenApplyAsync` never execute, or `onFinished` never arrives.

**Cause**: an intermediate Task created by `Task.runAsync(...)` / `supplyAsync(...)` is reclaimed by the GC once the method returns if it is not added to a still-running DAG, and the `CompletableFuture` pipeline breaks with it. Also, a `Task.compositionAsync` closure that only holds local references expires prematurely as well.

**How to investigate**:
- Keep the complete chain before `start()` / `test()` in a variable instead of letting it be a local variable.
- Use the name generated by `setName(getCaller())` together with `Logging` output to locate which chain segment was lost.
- Note that `AsyncTaskExecutor` only counts tasks passed to `executeTasks`; tasks that are not linked in are neither counted nor executed.

**Chapter sources**
- [Task.java:700-860](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L700-L860)
- [AsyncTaskExecutor.java:90-160](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L90-L160)

### cancel has no effect

**Symptom**: `executor.cancel()` was called, but the task does not exit for a long time.

**There are three possible layers of cause**:
1. `cancel()` was not called after `start()`; `AsyncTaskExecutor.cancel()` throws `IllegalStateException("Cannot cancel a not started TaskExecutor")` when `future == null`.
2. The task does not call `isCancelled()` at blocking points or in loop bodies. This is inherent to "cooperative cancellation": once execution enters `try{ Thread.sleep(...) }` without an `isCancelled()` check wrapped around it, the only exit is an external `thread.interrupt()`, which requires the upper layer to propagate the interrupt.
3. The retry timing of `FetchTask`: cancellation takes priority over the chunked sleep of `awaitRetryDelay`, but if a network read is not interruptible at all (some underlying implementations do not throw `InterruptedException`), explicit polling is required.

**How to investigate**:
- Add `if (isCancelled()) break;` at the head of long loops, and keep a separate check outside `updateProgress`.
- Check whether the log contains "Task aborted"; if not, execution never reached the `checkCancellation()` branch.
- Confirm the call order: `start()` first, then `cancel()`.

**Chapter sources**
- [AsyncTaskExecutor.java:90-115](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L90-L115)
- [AsyncTaskExecutor.java:330-346](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/AsyncTaskExecutor.java#L330-L346)
- [Task.java:60-95](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L60-L95)

### Duplicate subscription on EventBus

**Symptom**: after a version refresh the list is rendered twice, or the same download speed is updated twice.

**Cause**: `EventManager.register` deduplicates with `handlers.get(priority).contains(consumer)`, which presupposes that the **same object reference** is passed in. If a `new Consumer` is created every time, it is not treated as a duplicate and subscriptions accumulate.

**How to investigate**:
- Subscribers should `register` within a suitable component lifecycle and `unregister` in `onDestroy` / `onPause` / `dismiss`.
- For weak subscriptions, although the `WeakListener` of `registerWeak` removes itself when reclaimed, it is not reference-equal to the original consumer and `unregister(consumer)` has no effect, so a strong reference should be kept for unified management.
- If subscribers are rebuilt frequently, switch to `registerWeak` and let a container collect them for unified cleanup.

**Chapter sources**
- [EventManager.java:40-92](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L40-L92)

### Blocking threads cause ANR

**Symptom**: the UI stutters for several seconds after a task starts and Android shows an ANR.

**Root cause**: `EventManager.fireEvent` is `synchronized` and executes synchronously on the caller thread. If `fireEvent` runs on the Android main thread and a handler performs disk/network IO, the UI thread is blocked directly. Likewise, putting IO tasks on `task.executor()` without switching to the dedicated `Schedulers.io()` or Download pool can also saturate commonPool.

**How to investigate**:
- Add instrumentation logs at the firing points of `EventBus` and confirm whether the call stack comes from `MainThread`.
- If events must be published on the main thread, let the handlers drop onto `Schedulers.io()` themselves, or use `Schedulers.androidUIThread()` to proxy back to the UI thread (be careful not to switch back to the UI inside a handler to do heavy work).
- `Schedulers.shutdown()` interrupts the threads of every pool with `shutdownNow` when the app exits, avoiding lingering processes; if threads fail to exit, also check whether this cleanup path is called at the right place.
- `Task.updateProgress` has a built-in 1000ms throttle; if dropped frames still occur, lower the frequency or switch to incrementally appending logs.

**Chapter sources**
- [EventManager.java:50-70](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/event/EventManager.java#L50-L70)
- [Task.java:300-330](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/FCL/src/main/java/com/tungsten/fclcore/task/Task.java#L300-L330)
- [01-fclcore-task-event-launch.md:1-106](https://github.com/FCL-Team/FoldCraftLauncher/blob/d2e6fea90f3928bbaacdfca04b16b222c0118ee3/docs/source-reading/01-fclcore-task-event-launch.md#L1-L106)

## Conclusion

The task system of FoldCraft Launcher takes `Task` as its core contract, expresses DAG order with `getDependents / getDependencies`, and compiles that expression into a `CompletableFuture` pipeline with `AsyncTaskExecutor`, thereby gathering thread management, cancellation propagation, exception unwrapping and lifecycle callbacks into one deterministic scheduling layer. The `fetch` family provides reliable persistent download capability through the dedicated Download thread pool together with three-state ETag + checksum validation.

The event bus is deliberately kept minimal: routing by concrete class, ordering by priority, synchronous dispatch on the caller thread, plus an adjudicable Result semantics. It takes on no threading model responsibility, which must be kept in mind while debugging — performance bottlenecks usually hide in the handler's IO, not in `fireEvent` itself.

`TaskDialog` stitches both into the UI: executor mode automatically assembles task rows, logs and close behavior; pure display mode only renders stage nodes and lets an external coroutine drive `beginStage → succeedStage / failStage`. Understanding the difference between these two paths makes it possible to replace the task orchestration strategy behind the UI without touching the UI itself.

The closing notes can still be condensed into three points: cancellation must explicitly poll `isCancelled()`; the lifecycle of event subscriptions must be strictly aligned with the UI component; any IO inside an `EventBus` handler must choose its own thread, and assuming an automatic thread switch is never allowed.

[This section summarizes the views of the whole document and does not analyze specific source lines directly, so no chapter sources are attached]
