/** Invisible to people and assistive technology; never required. */
export function ContactHoneypot() {
  return <div hidden aria-hidden="true">
    <label>Leave this field empty<input name="contactWebsite" type="text" autoComplete="off" tabIndex={-1} /></label>
  </div>;
}
