/** Slim bar across the top of the window while a page or lesson body loads. Styled in index.html (it also shows
 * before the app's own CSS arrives); hidden for the first 300ms, so quick loads show nothing. */
export default function Loading() {
  return <div className="loading-bar" role="progressbar" aria-label="Loading" />
}
