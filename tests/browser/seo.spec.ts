import {test,expect} from '@playwright/test';
test('public SEO metadata and private routes have appropriate indexing directives',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:401,json:{success:false,message:'Please sign in.'}}));
 await page.goto('/');
 await expect(page).toHaveTitle('Design Forge | Architectural Visualization Studio');
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://designforge3d.com/');
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/index, follow/);
 await page.goto('/admin/login');
 await expect(page).toHaveTitle('Design Forge | Admin');
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');
 await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
 await page.goto('/does-not-exist');
 await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');
});
test('initial public HTML offers meaningful content without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();await page.goto('/');
 await expect(page.getByRole('heading',{name:'Design Forge — Architectural Visualization Studio'})).toBeVisible();
 await expect(page.getByRole('link',{name:'designforge25@gmail.com'})).toHaveAttribute('href','mailto:designforge25@gmail.com');
 await context.close();
});
