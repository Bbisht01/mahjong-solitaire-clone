import { PIECES, type Progress, type Result } from "@/lib/progress";
import { worldFor } from "@/lib/stage/worlds";
import { Row, Stars } from "./Controls";
import { Modal } from "./Modal";

export function WonDialog({
  result: r,
  progress,
  onNext,
  onAgain,
  onHome,
}: {
  result: Result;
  progress: Progress;
  onNext(): void;
  onAgain(): void;
  onHome(): void;
}) {
  const daily = r.mode === "daily",
    title = daily ? "Daily board cleared" : `Level ${r.level} cleared`;
  return (
    <Modal title={title} showTitle={false}>
      <div className="stars" role="img" aria-label={`${r.stars} of 3 stars`}>
        <Stars count={r.stars} />
      </div>
      <h2>{title}</h2>
      <p className="lead">
        {r.score.toLocaleString("en")} points{r.record && ", your best on this level"}. Longest combo:{" "}
        {r.topCombo}.{!daily && ` Next world: ${worldFor(r.level + 1).name}.`}
      </p>
      <ul className="earned">
        <li>1 undo</li>
        <li>
          {r.picture
            ? "Picture finished! 2 shuffles and 2 magnets"
            : `Picture piece ${progress.pieces % PIECES || PIECES} of ${PIECES}`}
        </li>
        {r.gift && <li>Gift for 3 wins in a row: 1 shuffle, 1 magnet and 1 hint</li>}
      </ul>
      <Row>
        <button type="button" className="quiet" onClick={onHome}>
          Home
        </button>
        {!daily && (
          <button type="button" className="quiet" onClick={onAgain}>
            Play again
          </button>
        )}
        <button type="button" className="main" autoFocus onClick={daily ? onHome : onNext}>
          {daily ? "Done" : "Next level"}
        </button>
      </Row>
    </Modal>
  );
}

export function LostDialog({
  undos,
  onUndo,
  onRetry,
  onHome,
}: {
  undos: number;
  onUndo(): void;
  onRetry(): void;
  onHome(): void;
}) {
  return (
    <Modal title="The tray is full">
      <p className="lead">
        Four tiles are waiting and none of them match. Try the level again
        {undos > 0 && ", or take back your last tile"}.
      </p>
      {undos > 0 && (
        <button type="button" className="quiet full" onClick={onUndo}>
          Take back last tile ({undos} left)
        </button>
      )}
      <Row>
        <button type="button" className="quiet" onClick={onHome}>
          Home
        </button>
        <button type="button" className="main" autoFocus onClick={onRetry}>
          Try again
        </button>
      </Row>
    </Modal>
  );
}
