// < ======================================================
// < Declarations
// < ======================================================

/**
 * HTML template for setup error
 */
const setupError = /* HTML */`

<div id="setup-error">
  <h1>Error</h1>
  <p>An error occurred when setting up the site</p>
</div>

<style>
#setup-error {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}
</style>

`

/**
 * HTML template for mobile error
 */
const mobileError = /* HTML */`

<div id="mobile-error">
  <h1>Not currently available on mobile devices</h1>
  <p>Please use a desktop browser to view the site</p>
</div>

<style>
#mobile-error {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}
</style>

`

// > ======================================================
// > Exports
// > ======================================================

export {
  mobileError,
  setupError
}