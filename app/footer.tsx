export default function Footer({ children }: { children?: React.ReactNode }) {
  return (
    <footer>
      {children}
      <p className="template-note">
        This site is a design template only and does not represent Hari Om Hindu
        Temple.
      </p>
    </footer>
  );
}
