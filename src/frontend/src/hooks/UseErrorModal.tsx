import { useState } from "react";
import Modal from "../components/modal/modal";

type State = { title: string; message: string } | null;

export function useErrorModal() {
  const [state, setState] = useState<State>(null);
  const showError = (message: string, title = "Error") =>
    setState({ title, message });
  const close = () => setState(null);

  const ErrorModal = (
    <Modal
      open={!!state}
      title={state?.title || ""}
      onClose={close}
      confirmLabel="OK"
      zIndex={100}
    >
      {state?.message}
    </Modal>
  );

  return { showError, close, ErrorModal };
}