import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function LoadingOverlay() {
  return (
    <div
      style={{
        position: "fixed",
        zIndex: 2000,
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        // background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <FontAwesomeIcon
        icon={["fas", "spinner"]}
        spin
        size="4x"
        color="#00000"
      />
    </div>
  );
}

export default LoadingOverlay;
