// Keep the studio, layouts and font requests out of the opening screen.
let module;
async function openStudio() {
  module = await import('./studio.js');
  return module.studio;
}
function resetPoster(clear = false) {
  module?.resetPoster(clear);
}
export { openStudio, resetPoster };
