import { RequestHandler } from "express";
import { getAllBanners } from "../services/banner.service";
import { getAbsoluteImagemUrl } from "../utils/get-absolute-image";

export const getBanners :RequestHandler = async (req,res) => {
    const banners = await getAllBanners()
    const bannersWithAbsoluteUrl = banners.map(banner => ({
        ...banner,
        img:getAbsoluteImagemUrl(banner.img)
    }))

    res.json({error:null,banners:bannersWithAbsoluteUrl})
}