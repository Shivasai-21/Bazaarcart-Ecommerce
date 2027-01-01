export interface Product { id:string; name:string; category:string; description:string; image_url:string; price:number; price_paise?:number; stock?:number }
export interface ProductResponse { items:Product[]; count:number }
export interface CartLine { product:Product; quantity:number }
export interface User { id:string; name:string; email:string; role?:string }