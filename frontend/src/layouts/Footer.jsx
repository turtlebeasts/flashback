export default function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-gray-900/60">
      <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} Flashback — your life, arranged.
      </div>
    </footer>
  );
}
