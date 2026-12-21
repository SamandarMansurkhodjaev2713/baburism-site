/** The supplied BOBURISM wordmark. It is drawn as a mask, so it takes the colour of the text around it. */
export function BrandLogo() {
  return (
    <>
      <span className="brand-logo" aria-hidden="true" />
      <span className="sr-only">Boburism</span>
    </>
  );
}
