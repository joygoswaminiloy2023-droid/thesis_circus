export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div>
      <div className="awning" />
      <div className="container-x grid min-h-[78vh] place-items-center py-10">
        <div className="card w-full max-w-md p-6 shadow-pop-lg sm:p-8">
          <h1 className="page-title text-3xl">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </div>
    </div>
  );
}
