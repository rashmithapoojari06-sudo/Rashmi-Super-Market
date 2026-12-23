import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'src', 'data.ts')
const manifestPath = path.join(root, 'src', 'product-images.json')
const source = await readFile(dataPath, 'utf8')
const catalog = [...source.matchAll(/'([^']+)': \[([^\]]+)\]/g)].flatMap(([, category, items], categoryIndex) =>
  [...items.matchAll(/'([^']+)'/g)].map(([, name], index) => ({
    id: `${categoryIndex}-${index}`,
    name,
    category,
  })),
)

const termsByName = {
  Rice: 'rice grains',
  'Wheat flour': 'wheat flour',
  Rava: 'semolina',
  Maida: 'maida flour',
  'Toor dal': 'pigeon pea split',
  'Moong dal': 'mung beans',
  'Chana dal': 'split chickpeas',
  'Urad dal': 'black gram',
  'Masoor dal': 'red lentils',
  'Green gram': 'green gram mung beans',
  Sugar: 'white sugar',
  Salt: 'table salt',
  Jaggery: 'jaggery',
  'Cooking oil': 'cooking oil bottle',
  Ghee: 'ghee clarified butter',
  'Mustard seeds': 'mustard seeds spice',
  'Cumin seeds': 'cumin seeds',
  Pepper: 'black peppercorns',
  'Turmeric powder': 'turmeric powder spice',
  'Chilli powder': 'red chili powder',
  'Coriander powder': 'coriander powder spice',
  'Garam masala': 'garam masala spice',
  'Sambar powder': 'sambar powder spice',
  'Rasam powder': 'rasam powder spice',
  'Biryani masala': 'biryani masala spice',
  Onion: 'onion vegetable',
  Potato: 'potato vegetable',
  Tomato: 'tomato vegetable',
  Carrot: 'carrot vegetable',
  Beans: 'green beans vegetable',
  Cabbage: 'cabbage vegetable',
  Cauliflower: 'cauliflower vegetable',
  Brinjal: 'eggplant brinjal vegetable',
  'Green chilli': 'green chili pepper',
  Ginger: 'ginger root',
  Garlic: 'garlic bulbs',
  Lemon: 'lemon fruit',
  Cucumber: 'cucumber vegetable',
  Apple: 'apple fruit',
  Banana: 'banana fruit',
  Orange: 'orange fruit',
  Grapes: 'grapes fruit',
  Mango: 'mango fruit',
  Papaya: 'papaya fruit',
  Pomegranate: 'pomegranate fruit',
  'Cashew nuts': 'cashew nuts',
  Almonds: 'almonds nuts',
  Raisins: 'raisins dried grapes',
  Peanuts: 'peanuts groundnuts',
  Dates: 'dates fruit',
  'Tea powder': 'tea leaves',
  'Coffee powder': 'coffee beans ground coffee',
  'Sugar-free sweetener': 'stevia sweetener',
  Horlicks: 'Horlicks malt drink',
  Bournvita: 'chocolate malt drink powder',
  Cornflakes: 'corn flakes cereal',
  Oats: 'oats grains',
  Biscuits: 'biscuits',
  Cookies: 'cookies biscuits',
  Bread: 'bread loaf',
  Rusk: 'rusk toast',
  Cakes: 'cake',
  Noodles: 'instant noodles',
  Pasta: 'pasta',
  Vermicelli: 'vermicelli',
  Chips: 'potato chips',
  Chocolates: 'chocolate bars',
  Candies: 'candy sweets',
  'Soft drinks': 'soft drink bottle',
  'Fruit juice': 'fruit juice',
  'Mineral water': 'mineral water bottle',
  Milk: 'milk',
  Curd: 'curd yogurt',
  Butter: 'butter dairy',
  Cheese: 'cheese',
  Paneer: 'paneer cheese',
  Shampoo: 'shampoo bottle',
  Soap: 'soap bar',
  Toothpaste: 'toothpaste',
  Toothbrush: 'toothbrush',
  'Hair oil': 'hair oil bottle',
  'Face wash': 'face wash cleanser',
  'Sanitary pads': 'sanitary pad',
  'Detergent powder': 'laundry detergent powder',
  'Dishwashing liquid': 'dishwashing liquid bottle',
  'Floor cleaner': 'floor cleaner bottle',
  'Toilet cleaner': 'toilet cleaner bottle',
  Handwash: 'hand wash soap bottle',
  'Tissue paper': 'tissue paper box',
  'Toilet paper': 'toilet paper roll',
  'Baby diapers': 'baby diaper',
  'Baby powder': 'baby powder',
  'Mosquito repellent': 'mosquito repellent',
  'Floor mop': 'floor mop',
  'Scrub pads': 'scouring scrub pad',
  'Garbage bags': 'garbage bag bin liner',
  Matchboxes: 'matchbox',
  Batteries: 'alkaline battery',
  'Aluminium foil': 'aluminium foil roll',
  'Paper plates': 'paper plates disposable',
}

const headers = { 'User-Agent': 'RashmiSuperMarketDemo/1.0 (product photo sourcing and attribution)' }
let lastRequestAt = 0
async function api(params) {
  const url = new URL('https://commons.wikimedia.org/w/api.php')
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)

  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = Math.max(0, 1000 - (Date.now() - lastRequestAt))
    if (wait) await new Promise(resolve => setTimeout(resolve, wait))
    try {
      const response = await fetch(url, { headers })
      lastRequestAt = Date.now()
      if (response.ok) {
        const result = await response.json()
        if (result.error) throw new Error(result.error.info || result.error.code)
        return result
      }
      if (response.status !== 429 || attempt === 4) throw new Error(`${response.status} ${response.statusText}`)
      await new Promise(resolve => setTimeout(resolve, (Number(response.headers.get('retry-after')) || 5) * 1000))
    } catch (error) {
      if (attempt === 4 || error.message.startsWith('429 ')) throw new Error(`${error.message}: ${url}`)
      await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 3000))
    }
  }
  throw new Error(`Unable to fetch ${url}`)
}

const chunks = (items, size) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size))
const normalize = value => value.replaceAll('_', ' ').toLocaleLowerCase()
const words = value => normalize(value).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
const genericTerms = new Set(['food','product','spice','powder','fruit','vegetable','bottle','dried','ground','fresh','whole','pack'])
const imageFile = title => /\.(?:jpe?g|png|webp)$/i.test(title)
const photoSearchResults = new Map()

for (const product of catalog) {
  const query = termsByName[product.name]
  if (!query) throw new Error(`No image search terms defined for ${product.name}`)
  const response = await api({
    action: 'query',
    list: 'search',
    srsearch: query,
    srnamespace: '6',
    srlimit: '10',
    srprop: 'snippet|size',
    format: 'json',
  })
  const queryTokens = words(query).filter(token => !genericTerms.has(token))
  const results = (response.query?.search || [])
    .filter(result => imageFile(result.title) && !/\b(?:logo|icon|diagram|map|poster|painting|artwork)\b/i.test(result.title))
    .map((result, index) => {
      const title = words(result.title.replace(/^File:/, ''))
      const snippet = words(result.snippet.replace(/<[^>]*>/g, ' '))
      const titleMatches = queryTokens.filter(token => title.some(word => word.includes(token) || token.includes(word))).length
      const snippetMatches = queryTokens.filter(token => snippet.includes(token)).length
      return { title: result.title, score: titleMatches * 10 + snippetMatches + Math.max(0, 2 - index / 10) }
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
  photoSearchResults.set(product.id, results)
  if (!results.length) console.warn(`No relevant photo search results for ${product.name}`)
}

const titleOwners = new Map()
for (const [id, results] of photoSearchResults) {
  for (const result of results) {
    const owners = titleOwners.get(result.title) || []
    owners.push({ id, score: result.score })
    titleOwners.set(result.title, owners)
  }
}

const fileTitles = [...titleOwners.keys()]
const metadataByTitle = new Map()
for (const batch of chunks(fileTitles, 40)) {
  const response = await api({
    action: 'query',
    titles: batch.join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '900',
    format: 'json',
  })
  for (const page of Object.values(response.query?.pages || {})) {
    const info = page.imageinfo?.[0]
    if (info) metadataByTitle.set(normalize(page.title), info)
  }
}

const selected = new Map()
const usedTitles = new Set()
for (const product of catalog) {
  const choices = photoSearchResults.get(product.id) || []
  for (const choice of choices) {
    if (usedTitles.has(normalize(choice.title))) continue
    const info = metadataByTitle.get(normalize(choice.title))
    const metadata = info?.extmetadata
    const license = metadata?.LicenseShortName?.value?.replace(/<[^>]*>/g, '').trim()
    const reusable = /^(CC BY(?:-SA)?(?:\s|$)|Public domain|CC0|PDM)/i.test(license || '')
    if (!info?.thumburl || !reusable || Math.min(info.width || 0, info.height || 0) < 350) continue
    selected.set(product.id, { product, info, metadata, license })
    usedTitles.add(normalize(choice.title))
    break
  }
}

const missing = catalog.filter(product => !selected.has(product.id))
if (missing.length) {
  throw new Error(`No suitably licensed, product-matched photo found for: ${missing.map(item => item.name).join(', ')}`)
}

const imageDirectory = path.join(root, 'public', 'products')
await mkdir(imageDirectory, { recursive: true })
const credits = {}
const failures = []
for (const batch of chunks([...selected.values()], 5)) {
  await Promise.all(batch.map(async ({ product, info, metadata, license }) => {
    try {
      const response = await fetch(info.thumburl, { headers })
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
      const extension = path.extname(new URL(info.thumburl).pathname) || '.jpg'
      const image = `/products/${product.id}${extension}`
      await writeFile(path.join(imageDirectory, `${product.id}${extension}`), Buffer.from(await response.arrayBuffer()))
      const fileName = info.thumburl.split('/').slice(-2, -1)[0] || product.name
      credits[product.id] = {
        title: (metadata.ObjectName?.value || decodeURIComponent(fileName)).replace(/<[^>]*>/g, '').trim(),
        creator: (metadata.Artist?.value || 'Unknown').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
        license,
        licenseUrl: metadata.LicenseUrl?.value || '',
        sourceUrl: info.descriptionurl,
        image,
      }
      console.log(`Fetched ${product.name}`)
    } catch (error) {
      failures.push(`${product.name}: ${error.message}`)
    }
  }))
}

if (failures.length) throw new Error(failures.join('\n'))
await writeFile(manifestPath, `${JSON.stringify(credits, null, 2)}\n`)
console.log(`Fetched and license-checked ${Object.keys(credits).length} product photos.`)
