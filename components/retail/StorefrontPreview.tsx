"use client";
import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DEMO_PRODUCTS, DEFAULT_FILTERS, GAMES, TYPES, filterProducts, money, changeCart, cartTotals, type Cart, type DemoProduct, type Filters, type Game, type ProductType } from "@/lib/retail/demo-store";
import styles from "./storefront.module.css";

const shortName:Record<Game,string>={"All games":"All games","Magic: The Gathering":"Magic","Pokémon":"Pokémon","Yu-Gi-Oh!":"Yu-Gi-Oh!","One Piece":"One Piece","Disney Lorcana":"Lorcana","Accessories":"Accessories"};
const swatches:Record<Game,string>={"All games":"#f4c542","Magic: The Gathering":"#eaa26b","Pokémon":"#f4c542","Yu-Gi-Oh!":"#b99ad9","One Piece":"#ef7474","Disney Lorcana":"#65d9eb","Accessories":"#93dcac"};
function Photo({p,small=false}:{p:DemoProduct;small?:boolean}){
 const [failed,setFailed]=useState(false);
 return <div className={small?styles.thumb:styles.photo} style={{backgroundColor:p.type==="Accessories"?"#172a37":undefined}}>
 {failed?<div className={styles.imageFallback}><span style={{color:swatches[p.game]}}>◇</span><span>{p.name}</span></div>:
 // eslint-disable-next-line @next/next/no-img-element
 <img src={p.image} alt={p.name+" example product image"} loading={small?"eager":"lazy"} referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>}
 </div>;
}
function SelectFilter({label,value,options,onChange}:{label:string;value:string;options:string[];onChange:(v:string)=>void}){
 const id=useId();
 return <label htmlFor={id} className={styles.filterLabel}>{label}<select id={id} value={value} onChange={e=>onChange(e.target.value)}><option value="">All {label.toLowerCase()}s</option>{options.map(v=><option key={v} value={v}>{v}</option>)}</select></label>;
}
export function StorefrontPreview(){
 const [filters,setFilters]=useState<Filters>({...DEFAULT_FILTERS});
 const [cart,setCart]=useState<Cart>({});
 const [view,setView]=useState<"grid"|"list">("grid");
 const [mobileFilters,setMobileFilters]=useState(false);
 const [fulfillment,setFulfillment]=useState<"pickup"|"shipping">("pickup");
 const [message,setMessage]=useState("");
 const cartDialog=useRef<HTMLDialogElement>(null);
 const result=useMemo(()=>filterProducts(DEMO_PRODUCTS,filters),[filters]);
 const totals=cartTotals(cart,DEMO_PRODUCTS);
 const update=<K extends keyof Filters,>(key:K,value:Filters[K])=>setFilters(f=>({...f,[key]:value}));
 const game=(value:Game)=>setFilters(f=>({...f,game:value,type:value==="Accessories"?"Accessories":f.type==="Accessories"?"All products":f.type,set:"",condition:"",finish:"",rarity:""}));
 const type=(value:ProductType)=>setFilters(f=>({...f,type:value,game:value==="Accessories"?"Accessories":f.game==="Accessories"?"All games":f.game,set:"",condition:"",finish:"",rarity:""}));
 const scope=DEMO_PRODUCTS.filter(p=>(filters.game==="All games"||p.game===filters.game)&&(filters.type==="All products"||p.type===filters.type));
 const options=(key:"condition"|"finish"|"set"|"rarity")=>[...new Set(scope.map(p=>p[key]).filter(Boolean))].sort();
 const add=(p:DemoProduct,delta=1)=>{setCart(c=>changeCart(c,p,delta));setMessage(delta>0?`${p.name} added to your demo cart.`:"Cart updated.");};
 const clear=()=>setFilters({...DEFAULT_FILTERS});
 const active=Number(!!filters.condition)+Number(!!filters.finish)+Number(!!filters.set)+Number(!!filters.rarity)+Number(!!filters.maxPrice)+Number(!filters.inStock);
 return <div className={styles.shop}>
   <div className={styles.previewNotice}><div><strong>Design preview</strong><span>Sample products, prices and stock. No real orders.</span></div><Link href="/shop/review">Desktop &amp; mobile preview ↗</Link></div>
   <div className={styles.wrap}>
     <div className={styles.breadcrumb}><Link href="/">Home</Link><span>/</span><span>Trading Cards</span></div>
     <div className={styles.hero}>
       <div><div className={styles.eyebrow}>PIXELNATION TCG</div><h1>Find your next card.</h1><p>Shop singles, sealed products and accessories. Build your deck, complete your collection, or pick up something new.</p></div>
       <div className={styles.heroActions}><span>Emporia, KS · Local pickup or shipping</span><button className={styles.cartButton} onClick={()=>cartDialog.current?.showModal()} aria-label={`Open demo cart, ${totals.count} items`}> <span aria-hidden="true">🛒</span> Cart <b>{totals.count}</b></button></div>
     </div>
     <div className={styles.searchWrap}><span aria-hidden="true">⌕</span><input aria-label="Search trading cards" placeholder="Search cards, sets, collector numbers…" value={filters.query} onChange={e=>update("query",e.target.value)}/>{filters.query&&<button onClick={()=>update("query","")} aria-label="Clear search">×</button>}</div>
     <nav className={styles.games} aria-label="Shop by game">{GAMES.map(g=><button type="button" key={g} onClick={()=>game(g)} className={filters.game===g?styles.activeGame:""} aria-pressed={filters.game===g}><span style={{background:swatches[g]}}/>{shortName[g]}</button>)}</nav>
     <div className={styles.catalog}>
       <aside className={`${styles.sidebar} ${mobileFilters?styles.sidebarOpen:""}`} aria-label="Product filters">
         <div className={styles.filterHeading}><h2>Filters</h2><button type="button" onClick={clear}>Reset all</button></div>
         <label className={styles.stockControl}><input type="checkbox" checked={filters.inStock} onChange={e=>update("inStock",e.target.checked)}/>In stock only</label>
         <SelectFilter label="Set" value={filters.set} options={options("set")} onChange={v=>update("set",v)}/>
         <SelectFilter label="Condition" value={filters.condition} options={options("condition")} onChange={v=>update("condition",v)}/>
         <SelectFilter label="Printing" value={filters.finish} options={options("finish")} onChange={v=>update("finish",v)}/>
         <SelectFilter label="Rarity" value={filters.rarity} options={options("rarity")} onChange={v=>update("rarity",v)}/>
         <label className={styles.filterLabel}>Maximum price<select value={filters.maxPrice} onChange={e=>update("maxPrice",e.target.value)}><option value="">Any price</option>{[5,10,25,50,100].map(v=><option key={v} value={v}>Under or equal to ${v}</option>)}</select></label>
         <button className={styles.mobileApply} onClick={()=>setMobileFilters(false)}>Show {result.length} products</button>
       </aside>
       <section className={styles.results} aria-label="Products">
         <div className={styles.types} role="group" aria-label="Product types">{TYPES.map(t=><button key={t} aria-pressed={filters.type===t} className={filters.type===t?styles.activeType:""} onClick={()=>type(t)}>{t}</button>)}</div>
         <div className={styles.toolbar}><div><h2>{filters.game==="All games"?(filters.type==="All products"?"All trading cards & products":filters.type):filters.game}</h2><p aria-live="polite">{result.length} example products</p></div><div className={styles.toolbarControls}>
           <button className={styles.mobileFilterButton} aria-expanded={mobileFilters} onClick={()=>setMobileFilters(s=>!s)}>Filters{active?` (${active})`:""}</button>
           <label className={styles.sortLabel}><span className={styles.sr}>Sort products</span><select value={filters.sort} onChange={e=>update("sort",e.target.value)}><option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name: A–Z</option></select></label>
           <div className={styles.views} role="group" aria-label="Product view"><button aria-label="Grid view" aria-pressed={view==="grid"} className={view==="grid"?styles.activeView:""} onClick={()=>setView("grid")}>▦</button><button aria-label="List view" aria-pressed={view==="list"} className={view==="list"?styles.activeView:""} onClick={()=>setView("list")}>☰</button></div>
         </div></div>
         {(filters.query||active>0)&&<div className={styles.applied}><span>{filters.query?`Search: “${filters.query}”`:"Filters applied"}</span><button onClick={clear}>Clear filters</button></div>}
         {result.length===0?<div className={styles.empty}><h3>No matching products</h3><p>Try another card name or clear the filters.</p><button onClick={clear}>View all products</button></div>:<div className={view==="grid"?styles.grid:styles.list}>
           {result.map(p=><article key={p.id} className={styles.product}>
             <Photo p={p}/>
             <div className={styles.productInfo}>
               <p className={styles.productGame} style={{color:swatches[p.game]}}>{p.game}</p>
               <h3>{p.name}</h3>
               <p className={styles.set}>{p.set}{p.number?` · #${p.number}`:""}</p>
               <p className={styles.variant}>{p.condition}{p.finish&&p.finish!=="Sealed"?` · ${p.finish}`:""}</p>
               <div className={styles.priceRow}><strong>{money(p.priceCents)}</strong><span className={p.stock>0?styles.available:styles.soldOut}>{p.stock>0?`${p.stock} in stock`:"Out of stock"}</span></div>
               <button className={styles.add} onClick={()=>add(p)} disabled={(cart[p.id]??0)>=p.stock}>{p.stock===0?"Out of stock":(cart[p.id]??0)>=p.stock?"All available added":cart[p.id]?`Add another · ${cart[p.id]} in cart`:"Add to cart"}</button>
             </div>
           </article>)}
         </div>}
       </section>
     </div>
     <div className={styles.bottom}><strong>Shop PixelNation in Emporia</strong><span>Local pickup and nationwide shipping are planned for launch.</span></div>
   </div>
   <p className={styles.sr} role="status">{message}</p>
   <dialog ref={cartDialog} className={styles.cartDialog} onClick={e=>{if(e.target===e.currentTarget)cartDialog.current?.close();}} aria-labelledby="preview-cart-title">
      <div className={styles.drawer}>
       <div className={styles.drawerHead}><div><h2 id="preview-cart-title">Your cart</h2><p>{totals.count} items · Design preview</p></div><button aria-label="Close cart" onClick={()=>cartDialog.current?.close()}>×</button></div>
       <div className={styles.cartContents}>{totals.count===0?<p>Your cart is empty. Explore the catalog to try it out.</p>:DEMO_PRODUCTS.filter(p=>cart[p.id]>0).map(p=><div key={p.id} className={styles.cartLine}><Photo p={p} small/><div><strong>{p.name}</strong><p>{p.condition} · {money(p.priceCents)}</p><div className={styles.quantity}><button aria-label={"Decrease "+p.name} onClick={()=>add(p,-1)}>−</button><span>{cart[p.id]}</span><button aria-label={"Increase "+p.name} disabled={cart[p.id]>=p.stock} onClick={()=>add(p)}>+</button><button className={styles.remove} onClick={()=>setCart(c=>changeCart(c,p,-(c[p.id]??0)))}>Remove</button></div></div><strong>{money(p.priceCents*cart[p.id])}</strong></div>)}</div>
       <div className={styles.drawerFoot}><fieldset><legend>Fulfillment</legend><label><input type="radio" name="fulfillment" checked={fulfillment==="pickup"} onChange={()=>setFulfillment("pickup")}/> Local pickup</label><label><input type="radio" name="fulfillment" checked={fulfillment==="shipping"} onChange={()=>setFulfillment("shipping")}/> Shipping</label></fieldset><div className={styles.subtotal}><span>Subtotal</span><strong>{money(totals.subtotal)}</strong></div><p>Tax and shipping will be calculated during live checkout.</p><button className={styles.checkout} disabled>Square checkout — coming soon</button><p>No orders, reservations or payments are created.</p></div>
      </div>
   </dialog>
 </div>;
}
