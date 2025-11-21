export default function Header() {
  return (
    <header style={{
        padding: "16px 24px",
        borderBottom: "1px solid #e5e5e5",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#ffffff",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "1.4rem" }}>
        Explore Your City Smarter
      </h1>
      <span style={{ fontSize: "0.9rem", color: "#666" }}>
        CrashMap
      </span>
    </header>
  );
}
