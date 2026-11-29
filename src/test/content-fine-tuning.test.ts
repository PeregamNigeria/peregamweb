import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DEFAULT_SETTINGS, filterProducts, type ProductWithCats } from "@/lib/data";
import { showroomSchemas } from "@/lib/structured-data";
import { teamInitials } from "@/components/about/initials";
import { DEALER_TRADE_CREDIT_DAYS } from "@/lib/brand-rules";

describe("Content fine-tuning rules", () => {
  it("limits the advertised dealer trade credit to 30 days", () => {
    expect(DEALER_TRADE_CREDIT_DAYS).toBe(30);
  });
  const sql = readFileSync("scripts/content-fine-tuning.sql", "utf8");
  const groups = {
    basic: ["Chromatic", "Happy", "Jolly"],
    cement: ["Clarens", "Cosmopolita", "Cusset", "Devon", "Evian", "Jessica", "Maison", "Tourmalet", "Walmer"],
    marble: ["Altamura", "Avorio", "Elite", "Emporio", "Portloren", "Onice", "Varenna", "Varese"],
    metal: ["Brooklyn", "Corten"],
    stone: ["Acuario", "Balistone", "Bassia", "Belcastel", "Delfis", "Fidenza", "Gela", "Mainstone", "Nistos", "Palomastone", "Soapstone", "Tucson"],
    wood: ["Alpino", "Forever", "Origin", "Ragusa", "Stylwood"],
  };
  for (const [look, names] of Object.entries(groups)) {
    it(`seeds the exact ${look} collections with unknown specifications omitted`, () => {
      const rows = sql.split("\n").filter(line => line.startsWith("INSERT INTO public.categories") && line.includes("'collection-" ) && line.includes(`slug='${look}'`));
      expect(rows).toHaveLength(names.length);
      for (const name of names) {
        expect(rows.filter(row => row.includes(`'${name}'`))).toHaveLength(1);
        const product = sql.split("\n").find(row => row.startsWith("INSERT INTO public.products") && row.includes(`'${name}'`));
        expect(product).toContain("'published','request_quote',NULL,'{m²,boxes}','m²','{}',true)");
        expect(product).not.toContain("dimensions");
      }
    });
  }
  it("combines collection selection with search and look filters", () => {
    const products = [
      {name:"Acuario",collection:"Acuario",sizes:[],tags:[],category_ids:["stone","acuario"]},
      {name:"Belcastel",collection:"Belcastel",sizes:[],tags:[],category_ids:["stone","belcastel"]},
    ] as unknown as ProductWithCats[];
    expect(filterProducts(products,"Acuario",{material:["stone"],collections:["acuario","belcastel"]}).map(p=>p.name)).toEqual(["Acuario"]);
    expect(filterProducts(products,"",{material:["metal"],collections:["acuario"]})).toEqual([]);
    expect(filterProducts(products,"",{})).toHaveLength(2);
  });
  it("preserves the approved eleven featured positions and only unfeatures the two old collections", () => {
    const names=["Acuario","Alpino","Avorio","Brooklyn","Belcastel","Emporio","Nistos","Palomastone","Origin","Ragusa","Cosmopolita"];
    names.forEach((name,index)=>expect(sql).toContain(`featured=true,featured_order=${index+1} WHERE slug='${name.toLowerCase()}'`));
    expect(sql).toContain("SET featured=false WHERE slug IN ('litium-wall','belgian-blue')");
  });
  it("publishes the new Sales Coordinators without bios or photos and uses approved initials", () => {
    expect(teamInitials("Chukwuebuka Asomugha")).toBe("CA");
    expect(teamInitials("Pius Okere")).toBe("PO");
    for(const name of ["Chukwuebuka Asomugha","Pius Okere"]){
      const row=sql.split("\n").find(line=>line.startsWith("INSERT INTO public.leaders")&&line.includes(name));
      expect(row).toContain("'Sales Coordinator'");
      expect(row).not.toMatch(/bio|photo_url/);
    }
  });
  it("emits only the open Port Harcourt showroom and its own phone", () => {
    const rooms=[{id:"lagos",city:"Lagos",status:"coming_soon",address:"stored address"},{id:"ph",city:"Port Harcourt",status:"open",address:"existing address",phone:"+234 816 044 5113"},{id:"abuja",city:"Abuja",status:"coming_soon"}];
    const schemas=showroomSchemas(DEFAULT_SETTINGS,rooms as Parameters<typeof showroomSchemas>[1]);
    expect(schemas).toHaveLength(1);
    expect(schemas[0]?.telephone).toBe("+234 816 044 5113");
    expect(schemas[0]?.address.addressLocality).toBe("Port Harcourt");
  });
  it("marks all three showrooms coming soon in the reset script", () => {
    const line = sql.split("\n").find(l => l.includes("SET status='coming_soon'"));
    expect(line).toContain("city IN ('Lagos','Port Harcourt','Abuja')");
  });
});