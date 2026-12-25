export default function DemoLayout({ children }) {
  return (
    <div className="space-y-8">
      <p role="note" className="max-w-[44rem] rounded-md border-l-4 border-indigo bg-indigo-tint px-4 py-3">
        <strong>Sample data.</strong> The people and answers here are invented. Try anything: nothing you do is saved.
      </p>
      {children}
    </div>
  );
}
