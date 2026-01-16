export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8"
      >
        <path
          d="M16 2L19.5359 8.99043L20.2929 10.7324C23.0982 17.4391 28 30 28 30H18.25L16.5 26L14.75 30H4C4 30 7.33333 22.6667 10.3333 16.3333C12.1627 12.507 13.629 9.38073 14.5459 7.15181L16 2Z"
          fill="hsl(var(--primary))"
        />
        <path
          d="M14.75 30H4C4 30 7.33333 22.6667 10.3333 16.3333C11.588 13.5829 12.7936 10.9852 13.8433 8.81093L14.5459 7.15181C13.629 9.38073 12.1627 12.507 10.3333 16.3333C7.33333 22.6667 4 30 4 30H14.75Z"
          fill="hsl(var(--accent))"
        />
        <path d="M14.5 17.5L13 15L14 14H18L19 15L17.5 17.5H14.5Z" fill="hsl(var(--foreground))" />
        <path d="M16 19L15.5 21" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M15.5 23L15 25" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col font-headline font-bold leading-none">
        <span className="text-foreground text-lg">HYBRID</span>
        <span className="text-sm">
          <span className="text-foreground">NY-</span>
          <span className="text-primary">DASH</span>
        </span>
      </div>
    </div>
  );
}
