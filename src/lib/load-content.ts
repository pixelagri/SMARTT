type EventContentComponent = (typeof import("@/components/sections/event-content"))["EventContent"]

let component: EventContentComponent | undefined

/** The reading page, once its separate chunk has arrived. */
export const loadedContent = () => component

/** The opening needs none of the reading page's code, so it is fetched separately. */
export async function loadContent() {
  component ??= (await import("@/components/sections/event-content")).EventContent
}
