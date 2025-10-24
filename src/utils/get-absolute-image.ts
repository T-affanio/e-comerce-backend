import { getBaseUrl } from "./get-base-url"

export const getAbsoluteImagemUrl = (path:string) => {
    return`${getBaseUrl()}/${path}`
}