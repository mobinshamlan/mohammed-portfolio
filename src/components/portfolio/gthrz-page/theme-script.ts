export const themeKey = "gthrz-theme";

/**
 * Runs inline as the first child of the page root, before the page paints:
 * applies the saved choice there, defaulting to night.
 */
export const themeScript = `try{if(localStorage.getItem("${themeKey}")==="day")document.currentScript.parentElement.dataset.theme="day"}catch(e){}`;
