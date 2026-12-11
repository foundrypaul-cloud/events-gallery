import {test,expect} from "@playwright/test";
test("guest route works without Google config and rejects foreign URLs",async({page})=>{
 await page.goto("/drive/");
 await expect(page.getByRole("heading",{name:"Wedding memories"})).toBeVisible();
 await expect(page.getByRole("button",{name:/Connect Google account/})).toHaveCount(0);
 await page.getByLabel("Google Drive folder link").fill("https://evil.test/drive/folders/root_123");
 await expect(page.getByRole("link",{name:/Open original in Drive/})).toHaveCount(0);
 await page.getByLabel("Google Drive folder link").fill("https://drive.google.com/drive/folders/root_123");
 await expect(page.getByRole("link",{name:/Open original in Drive/})).toHaveAttribute("href","https://drive.google.com/drive/folders/root_123");
 await page.getByRole("button",{name:"Show gallery QR"}).click();
 await expect(page.getByRole("img",{name:"QR code for the gallery entry page"})).toBeVisible();
});
