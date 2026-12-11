import { googleFontsStylesheetUrl } from "../fonts";

export default function GoogleFontsLinks() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link rel="stylesheet" href={googleFontsStylesheetUrl} />
    </>
  );
}
