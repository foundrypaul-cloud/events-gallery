import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("search, view and persist favourites",async({page})=>{
 await page.goto("/demo/");
 await expect(page.getByRole("status")).toHaveText("24 photos");
 await page.getByRole("searchbox",{name:"Search photos"}).fill("Golden hour");
 await expect(page.getByRole("status")).toHaveText("2 photos");
 await page.getByRole("button",{name:"Open Golden hour",exact:true}).click();
 await expect(page.getByRole("dialog",{name:"Golden hour"})).toBeVisible();
 await page.getByRole("button",{name:"Close viewer"}).click();
 await page.getByRole("button",{name:"Add favourite: Golden hour",exact:true}).click();
 await page.getByRole("button",{name:"Favourites",exact:true}).click();
 await expect(page.getByRole("status")).toHaveText("1 photo");
 await page.reload();
 await page.getByRole("button",{name:"Favourites",exact:true}).click();
 await expect(page.getByRole("status")).toHaveText("1 photo");
});
test("albums and accessible core route",async({page})=>{
 await page.goto("/demo/");
 await expect(page.getByRole("status")).toHaveText("24 photos");
 await page.getByRole("button",{name:"Albums",exact:true}).click();
 await page.getByRole("button",{name:/A celebration/}).click();
 await expect(page.getByRole("heading",{name:"A celebration"})).toBeVisible();
 await expect(page.getByRole("status")).toHaveText("6 photos");
 const report=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
 expect(report.violations).toEqual([]);
});
