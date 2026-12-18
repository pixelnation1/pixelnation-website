// Synthetic quantities and prices for the preview only. Not a source of live inventory.
export const GAMES = ["All games","Magic: The Gathering","Pokémon","Yu-Gi-Oh!","One Piece","Disney Lorcana","Accessories"] as const;
export const TYPES = ["All products","Singles","Sealed","Accessories"] as const;
export type Game = (typeof GAMES)[number];
export type ProductType = (typeof TYPES)[number];
export type DemoProduct = {id:string; name:string; game:Exclude<Game,"All games">; type:Exclude<ProductType,"All products">; set:string; condition:string; finish:string; rarity:string; number:string; priceCents:number; stock:number; image:string};
export const DEMO_PRODUCTS: DemoProduct[] = [
  {id:"sol-ring",name:"Sol Ring",game:"Magic: The Gathering",type:"Singles",set:"Commander Masters",condition:"Near Mint",finish:"Foil",rarity:"Uncommon",number:"703",priceCents:2199,stock:3,image:"https://cdn11.bigcommerce.com/s-ua4dd/images/stencil/1280w/products/132282/239554/7454e0cc-98c2-48a1-b2c9-49908d2aedcc__73202.1690414979.png"},
  {id:"charizard",name:"Charizard ex",game:"Pokémon",type:"Singles",set:"Obsidian Flames",condition:"Near Mint",finish:"Holofoil",rarity:"Double Rare",number:"125/197",priceCents:899,stock:5,image:"https://images.pokemontcg.io/sv3/125.png"},
  {id:"lightning-bolt",name:"Lightning Bolt",game:"Magic: The Gathering",type:"Singles",set:"Double Masters 2022",condition:"Near Mint",finish:"Non-foil",rarity:"Common",number:"117",priceCents:249,stock:12,image:"https://down-ph.img.susercontent.com/file/ph-11134207-7r990-lqcub78w50or9c"},
  {id:"pikachu",name:"Pikachu",game:"Pokémon",type:"Singles",set:"Scarlet & Violet—151",condition:"Near Mint",finish:"Non-foil",rarity:"Common",number:"025/165",priceCents:199,stock:8,image:"https://images.pokemontcg.io/sv3pt5/25.png"},
  {id:"rhystic-study",name:"Rhystic Study",game:"Magic: The Gathering",type:"Singles",set:"Jumpstart",condition:"Lightly Played",finish:"Non-foil",rarity:"Rare",number:"169",priceCents:3499,stock:2,image:"https://api.tcg.land/images/mtg/v2/jmp/169/en/a-100.webp"},
  {id:"elsa",name:"Elsa – Spirit of Winter",game:"Disney Lorcana",type:"Singles",set:"The First Chapter",condition:"Near Mint",finish:"Non-foil",rarity:"Legendary",number:"42/204",priceCents:1299,stock:2,image:"https://www.tiendalorcanatcg.com/392-large_default/042204en1-elsa-spirit-of-winter-temporada-1-carta-en-ingles.jpg"},
  {id:"foundations",name:"Foundations Play Booster",game:"Magic: The Gathering",type:"Sealed",set:"Foundations",condition:"Factory Sealed",finish:"Sealed",rarity:"",number:"",priceCents:499,stock:24,image:"https://worldofgames.gr/app/uploads/2024/11/WOCD36280001-1-foundations-play-booster.jpg"},
  {id:"obsidian",name:"Obsidian Flames Booster Pack",game:"Pokémon",type:"Sealed",set:"Obsidian Flames",condition:"Factory Sealed",finish:"Sealed",rarity:"",number:"",priceCents:499,stock:18,image:"https://myshopville.com/cdn/shop/files/pokemon-tcg-scarlet-and-violet-obsidian-flames-booster-pack-box-cover.jpg"},
  {id:"luffy",name:"Monkey D. Luffy",game:"One Piece",type:"Singles",set:"Romance Dawn (Japanese)",condition:"Near Mint",finish:"Non-foil",rarity:"Leader",number:"OP01-003",priceCents:199,stock:4,image:"https://down-my.img.susercontent.com/file/my-11134207-7r98o-lkkjmn1txzhp68"},
  {id:"blue-eyes",name:"Blue-Eyes White Dragon",game:"Yu-Gi-Oh!",type:"Singles",set:"Legend of Blue Eyes White Dragon",condition:"Lightly Played",finish:"Holofoil",rarity:"Ultra Rare",number:"LOB-001",priceCents:2499,stock:1,image:"https://i.ebayimg.com/images/g/SVkAAeSw7Rtpk20L/s-l1200.webp"},
  {id:"tower",name:"Command Tower",game:"Magic: The Gathering",type:"Singles",set:"Commander Masters",condition:"Near Mint",finish:"Non-foil",rarity:"Common",number:"",priceCents:99,stock:0,image:"https://i.ebayimg.com/images/g/htIAAOSw6SJk0SMG/s-l1600.jpg"},
  {id:"deck-box",name:"PixelNation Chocobo Deck Box",game:"Accessories",type:"Accessories",set:"PixelNation 3D Prints",condition:"New",finish:"",rarity:"",number:"",priceCents:1999,stock:6,image:"/images/prints/tabletop/chocobo-open.jpg"},
];
export type Filters={query:string;game:Game;type:ProductType;condition:string;finish:string;set:string;rarity:string;maxPrice:string;inStock:boolean;sort:string};
export const DEFAULT_FILTERS:Filters={query:"",game:"All games",type:"All products",condition:"",finish:"",set:"",rarity:"",maxPrice:"",inStock:true,sort:"featured"};
export const money=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
export function filterProducts(products:DemoProduct[], f:Filters) {
 const words=f.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const list=products.filter(p=>{
   const haystack=[p.name,p.game,p.set,p.number,p.finish,p.rarity].join(" ").toLowerCase();
   return words.every(word=>haystack.includes(word))&&(f.game==="All games"||p.game===f.game)&&(f.type==="All products"||p.type===f.type)&&(!f.condition||p.condition===f.condition)&&(!f.finish||p.finish===f.finish)&&(!f.set||p.set===f.set)&&(!f.rarity||p.rarity===f.rarity)&&(!f.maxPrice||p.priceCents<=Number(f.maxPrice)*100)&&(!f.inStock||p.stock>0);
 });
 if(f.sort==="price-asc") list.sort((a,b)=>a.priceCents-b.priceCents);
 if(f.sort==="price-desc") list.sort((a,b)=>b.priceCents-a.priceCents);
 if(f.sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
 return list;
}
export type Cart=Record<string,number>;
export function changeCart(cart:Cart,p:DemoProduct,delta:number=1):Cart{
 const count=Math.max(0,Math.min(p.stock,(cart[p.id]??0)+delta));
 const next={...cart}; if(count) next[p.id]=count; else delete next[p.id]; return next;
}
export function cartTotals(cart:Cart,products:DemoProduct[]){
 return products.reduce((s,p)=>({count:s.count+(cart[p.id]??0),subtotal:s.subtotal+(cart[p.id]??0)*p.priceCents}),{count:0,subtotal:0});
}
