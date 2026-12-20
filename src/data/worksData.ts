export interface WorkItem {
  workId: string
  status?: string
  sort: number | null
  title: string
  desc: string
  image: string
  url: string
}

const API_ENDPOINT = 'https://teddream.tw/cms/items/Developments?fields=workId,status,sort,title,desc,image,url&sort=sort'
const ASSET_BASE_URL = 'https://teddream.tw/cms/assets/'

/**
 * 取得作品列表 API
 */
export const fetchWorksList = async (): Promise<WorkItem[]> => {
  try {
    const response = await fetch(API_ENDPOINT)
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
    
    const result = await response.json()
    const rawData: WorkItem[] = result.data || []

    // 1. 依照 sort 欄位轉為數字進行遞增排序 (1 -> 2 -> 3...)，無 sort 值排在最後
    // 2. 將 image UUID 自動轉換為完整圖片 API 網址
    return rawData
      .sort((a, b) => {
        const sortA = a.sort != null ? Number(a.sort) : Number.POSITIVE_INFINITY
        const sortB = b.sort != null ? Number(b.sort) : Number.POSITIVE_INFINITY
        if (sortA !== sortB) return sortA - sortB
        return Number(a.workId) - Number(b.workId)
      })
      .map(item => ({
        ...item,
        image: item.image && !item.image.startsWith('http')
          ? `${ASSET_BASE_URL}${item.image}?width=500&format=webp&quality=90`
          : item.image
      }))
  } catch (error) {
    console.error('Failed to fetch works list:', error)
    return []
  }
}