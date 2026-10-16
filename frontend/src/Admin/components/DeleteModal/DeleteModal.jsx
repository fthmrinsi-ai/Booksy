import "./DeleteModal.css";

const DeleteModal = ({
  isOpen,
  type = "confirm",
  itemName = "item",
  loading = false,
  onCancel,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  const isConfirm = type === "confirm";
  const isSuccess = type === "success";

  const title = isConfirm
    ? `Delete ${itemName}?`
    : isSuccess
      ? "Deleted Successfully!"
      : "Something Went Wrong";

  const message = isConfirm
    ? `Are you sure you want to delete this ${itemName}? It will no longer be visible to users.`
    : isSuccess
      ? `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} deleted successfully.`
      : `Unable to delete the ${itemName}. Please try again.`;

  return (
    <div className="delete-modal-overlay">
      <div
        className="delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <div
          className={`delete-modal-icon ${
            isConfirm ? "warning" : isSuccess ? "success" : "error"
          }`}
        >
          {isConfirm ? "!" : isSuccess ? "✓" : "×"}
        </div>

        <h2 id="delete-modal-title">{title}</h2>
        <p>{message}</p>

        <div className="delete-modal-actions">
          {isConfirm ? (
            <>
              <button
                className="delete-modal-cancel"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                className="delete-modal-confirm"
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </>
          ) : (
            <button className="delete-modal-ok" onClick={onClose}>
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
