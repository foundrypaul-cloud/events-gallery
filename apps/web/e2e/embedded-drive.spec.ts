import {test,expect} from "@playwright/test";
test("link shared collection opens inside the app",async({page})=>{
 await page.route("https://drive.google.com/embeddedfolderview?**",route=>route.fulfill({contentType:"text/html",body:"<p>Test collection</p>"}));
 await page.goto("/drive/#folder="+encodeURIComponent("https://drive.google.com/drive/folders/root_123"));
 const grid=page.getByTitle("Wedding albums — embedded Drive grid");
 await expect(grid).toBeVisible();
 await expect(grid).toHaveAttribute("src","https://drive.google.com/embeddedfolderview?id=root_123#grid");
 await expect(page).toHaveURL(/\/drive\/$/);
});
