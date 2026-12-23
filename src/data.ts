import imageCredits from './product-images.json'

export type Product = {
  id: string
  name: string
  category: string
  unit: string
  price: number
  image: string
  imageCredit: ImageCredit
  reorderLevel: number
  stock: number
}

export type ImageCredit = {
  title: string
  creator: string
  license: string
  licenseUrl: string
  sourceUrl: string
  image: string
}

const imageManifest = imageCredits as Record<string, ImageCredit>
const getImageCredit = (id: string): ImageCredit => {
  const credit = imageManifest[id]
  if (!credit) throw new Error(`Missing image and attribution for product ${id}`)
  return credit
}

const catalog: Record<string, string[]> = {
  'Staples & spices': ['Rice','Wheat flour','Rava','Maida','Toor dal','Moong dal','Chana dal','Urad dal','Masoor dal','Green gram','Sugar','Salt','Jaggery','Cooking oil','Ghee','Mustard seeds','Cumin seeds','Pepper','Turmeric powder','Chilli powder','Coriander powder','Garam masala','Sambar powder','Rasam powder','Biryani masala'],
  'Vegetables': ['Onion','Potato','Tomato','Carrot','Beans','Cabbage','Cauliflower','Brinjal','Green chilli','Ginger','Garlic','Lemon','Cucumber'],
  'Fruits': ['Apple','Banana','Orange','Grapes','Mango','Papaya','Pomegranate'],
  'Dry fruits': ['Cashew nuts','Almonds','Raisins','Peanuts','Dates'],
  'Breakfast': ['Tea powder','Coffee powder','Sugar-free sweetener','Horlicks','Bournvita','Cornflakes','Oats'],
  'Snacks & drinks': ['Biscuits','Cookies','Bread','Rusk','Cakes','Noodles','Pasta','Vermicelli','Chips','Chocolates','Candies','Soft drinks','Fruit juice','Mineral water'],
  'Dairy': ['Milk','Curd','Butter','Cheese','Paneer'],
  'Personal care': ['Shampoo','Soap','Toothpaste','Toothbrush','Hair oil','Face wash','Sanitary pads'],
  'Household': ['Detergent powder','Dishwashing liquid','Floor cleaner','Toilet cleaner','Handwash','Tissue paper','Toilet paper','Baby diapers','Baby powder','Mosquito repellent','Floor mop','Scrub pads','Garbage bags','Matchboxes','Batteries','Aluminium foil','Paper plates'],
}

export const products: Product[] = Object.entries(catalog).flatMap(([category, names], categoryIndex) =>
  names.map((name, index) => {
    const id = `${categoryIndex}-${index}`
    const imageCredit = getImageCredit(id)
    return {
      id,
      name,
      category,
      unit: category === 'Vegetables' || category === 'Fruits' ? '1 kg' : ['Milk','Curd','Soft drinks','Fruit juice','Mineral water'].includes(name) ? '1 litre' : '1 pack',
      price: Math.round((35 + ((index * 17 + categoryIndex * 23) % 260)) / 5) * 5,
      image: id === '4-0' ? '/tea-powder.png' : id === '0-20' ? '/coriander-powder.png' : imageCredit.image,
      imageCredit,
      reorderLevel: 8 + (index % 5),
      stock: 3 + ((index * 7 + categoryIndex * 3) % 34),
    }
  })
)

export const categories = Object.keys(catalog)
const categoryRepresentatives: Record<string, string> = {
  'Staples & spices': 'Rice',
  Vegetables: 'Tomato',
  Fruits: 'Apple',
  'Dry fruits': 'Almonds',
  Breakfast: 'Tea powder',
  'Snacks & drinks': 'Biscuits',
  Dairy: 'Milk',
  'Personal care': 'Soap',
  Household: 'Detergent powder',
}

const categoryImages: Record<string, string> = {
  'Staples & spices': '/staples-spices-category.png',
  Fruits: '/fruits-category.png',
  Vegetables: '/vegetables-category.png',
  'Dry fruits': '/dry-fruits-category.png',
  'Personal care': '/personal-care-category.png',
  Dairy: '/dairy-category.png',
  'Snacks & drinks': '/snacks-drinks-category.png',
  Breakfast: '/breakfast-category.png',
  Household: '/household-category.png',
}

export const getCategoryImage = (category: string) => {
  if (categoryImages[category]) return categoryImages[category]
  const representative = categoryRepresentatives[category]
  const product = products.find(item => item.category === category && item.name === representative)
  if (!product) throw new Error(`No product image found for category ${category}`)
  return product.image
}
export const suppliers = [
  { id:'S1', name:'Karnataka Farms Co.', leadTimeDays:2, phone:'98450 10021', type:'Produce' },
  { id:'S2', name:'Namma Grains & Pulses', leadTimeDays:4, phone:'98450 10022', type:'Staples' },
  { id:'S3', name:'Coastal Dairy Works', leadTimeDays:1, phone:'98450 10023', type:'Dairy' },
]
export const team = [
  ['Arjun Rao','Store manager'],['Meera Shetty','Assistant manager'],['Vikas Pai','Accountant'],['Lakshmi Naik','Purchase manager'],['Rahul Kumar','Inventory manager'],
  ['Nisha','Cashier'],['Pooja','Cashier'],['Deepak','Cashier'],['Asha','Sales staff'],['Kiran','Sales staff'],['Suma','Sales staff'],['Naveen','Sales staff'],
  ['Ganesh','Warehouse worker'],['Ravi','Warehouse worker'],['Mohan','Delivery staff'],['Vinod','Delivery staff'],['Basava','Security guard'],['Manju','Security guard'],['Lata','Cleaning staff'],['Radha','Cleaning staff'],
]
