export const AuthHeading = ({ title, text }: { title: string; text?: string }) => (
  <div className="flex flex-col gap-2">
    <h1 className="text-[32px] leading-10 font-light tracking-[-0.5px] text-fg">{title}</h1>
    {text && <p className="text-[15px] font-light text-fg-muted">{text}</p>}
  </div>
);

/** What a sign-in form needs to bring people back to where they were. */
export const HiddenFields = ({ lang, next }: { lang: string; next?: string }) => (
  <>
    <input type="hidden" name="lang" value={lang} />
    {next && <input type="hidden" name="next" value={next} />}
  </>
);
