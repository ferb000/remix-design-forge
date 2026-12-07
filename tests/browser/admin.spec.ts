import { test, expect } from '@playwright/test';

test.beforeEach(async ({page}) => {
  let authenticated=false;
  const user={id:'test-admin',email:'director@example.com',name:'Studio Director',role:'super_admin'};
  await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/api/auth/login') {
      authenticated=true;
      return route.fulfill({json:{success:true,user,expiresAt:Date.now()+3600000}});
    }
    if(path==='/api/auth/logout') { authenticated=false; return route.fulfill({json:{success:true,data:true}}); }
    if(path==='/api/auth/session') return route.fulfill({status:authenticated?200:401,json:{success:authenticated,data:authenticated?user:null}});
    if(path==='/api/health') return route.fulfill({json:{success:true,data:{status:'ok'}}});
    if(['/api/inquiries','/api/bookings'].includes(path) && !authenticated) return route.fulfill({status:401,json:{success:false,message:'Please sign in again.'}});
    return route.fulfill({json:{success:true,data:[]}});
  });
});

test('visitors cannot enter the dashboard with forged local storage',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('design_forge_admin_token','fake');
    localStorage.setItem('design_forge_admin_user',JSON.stringify({role:'super_admin'}));
  });
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByText('Sign In To Console')).toBeVisible();
  await expect(page.getByText('Portfolio Works', {exact:false})).toHaveCount(0);
  await expect(page.locator('input[type=password]')).toHaveValue('');
  expect(await page.evaluate(()=>localStorage.getItem('design_forge_admin_token'))).toBeNull();
});
test('public navigation contains no admin shortcut and legacy hash does not open admin',async({page})=>{
  await page.goto('/#admin');
  await expect(page.getByRole('button',{name:'Open navigation menu'})).toBeVisible();
  await page.getByRole('button',{name:'Open navigation menu'}).click();
  await expect(page.getByText('Admin Console',{exact:true})).toHaveCount(0);
  await expect(page.getByText('Test Admin Credentials:')).toHaveCount(0);
});
test('successful login enters the dashboard and logout returns to the protected login route',async({page})=>{
  await page.goto('/admin/login');
  await page.locator('input[type=email]').fill('director@example.com');
  await page.locator('input[type=password]').fill('a-real-password');
  await page.getByText('Sign In To Console').click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByText('Portfolio Works', {exact:false})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('design_forge_admin_token'))).toBeNull();
  await page.getByRole('button',{name:'Sign Out'}).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test('administrator can replace website images on a narrow screen',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  const saved:Record<string,string>={};
  const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aoyoAAAAASUVORK5CYII=';
  await page.route('**/api/site-content**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(route.request().method()==='PUT') {
      expect(route.request().headers()['content-type']).toContain('multipart/form-data');
      saved[path.split('/').pop()!]=image;
      return route.fulfill({json:{success:true,data:{url:image}}});
    }
    return route.fulfill({json:{success:true,data:saved}});
  });
  await page.goto('/admin/login');
  await page.locator('input[type=email]').fill('director@example.com');
  await page.locator('input[type=password]').fill('a-real-password');
  await page.getByText('Sign In To Console').click();
  await page.getByRole('button',{name:'Website images',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Website images'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  for(const label of ['About Me portrait','01 · Discovery & Intent']) {
    await page.getByLabel(label,{exact:true}).setInputFiles({name:'replacement.png',mimeType:'image/png',buffer:Buffer.from(image.split(',')[1],'base64')});
    await expect(page.getByRole('status')).toContainText('Image saved');
    await expect(page.getByRole('img',{name:label,exact:true})).toHaveAttribute('src',image);
  }
  await expect(page.locator('input[type=file]')).toHaveCount(16);
  await page.screenshot({path:'test-results/mobile-admin-images.png'});
  await page.goto('/');
  await page.getByRole('button',{name:'Open navigation menu'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'About',exact:true}).click();
  await expect(page.getByRole('img',{name:'Ivan, Founder of Design Forge'}).first()).toHaveAttribute('src',image);
});

test('all ten process steps use independent images and refresh without reloading',async({page})=>{
  const images:Record<string,string>={};
  const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aoyoAAAAASUVORK5CYII=';
  for(let step=1;step<=10;step++)images['processStep'+String(step).padStart(2,'0')]=image+'#step'+step;
  await page.route('**/api/site-content',route=>route.fulfill({json:{success:true,data:images}}));
  await page.goto('/');
  await page.getByRole('button',{name:'Open navigation menu'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Creative Process',exact:true}).click();
  for(let step=1;step<=10;step++){
    if(step>1)await page.getByRole('button',{name:new RegExp('^Jump to Step '+String(step).padStart(2,'0')+':')}).click();
    await expect(page.locator('#section-process img').filter({visible:true}).first()).toHaveAttribute('src',image+'#step'+step);
    await page.waitForTimeout(400);
  }
  images.processStep10=image+'#updated';
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await expect(page.locator('#section-process img').filter({visible:true}).first()).toHaveAttribute('src',image+'#updated');
});
