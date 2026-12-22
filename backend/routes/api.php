<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\JobController;
use App\Http\Controllers\Admin\MenuController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\UserGroupController;
use App\Http\Controllers\Admin\CompanyProfileController;
use App\Http\Controllers\Admin\CompanyValueController;
use App\Http\Controllers\Admin\CompanySocialMediaController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SolutionController;
use App\Http\Controllers\Admin\HeroSlideController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Middleware\AdminAuth;
use App\Http\Middleware\CheckPermission;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\MessageController;
use App\Http\Controllers\Admin\ProjectCategoryController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\ProjectImageController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\GalleryCategoryController;
use App\Http\Controllers\Admin\GalleryPlacementController;
use App\Http\Controllers\Admin\ProductCategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\MailConfigController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\HeroSlideController;

Route::prefix('public')->group(function () {
    Route::get('/health', [PublicController::class, 'health']);
    Route::get('/services', [PublicController::class, 'services']);
    Route::get('/projects', [PublicController::class, 'projects']);
    Route::get('/clients', [PublicController::class, 'clients']);
    Route::get('/team', [PublicController::class, 'team']);
    Route::get('/posts', [PublicController::class, 'posts']);
    Route::get('/jobs', [PublicController::class, 'jobs']);
    Route::get('/settings', [PublicController::class, 'settings']);
    Route::post('/contact', [PublicController::class, 'contact']);
    Route::post('/track-visit', [PublicController::class, 'trackVisit']);
    Route::get('/company-profile', [PublicController::class, 'companyProfile']);
    Route::get('/company-values', [PublicController::class, 'companyValues']);
    Route::get('/company-social-media', [PublicController::class, 'companySocialMedia']);
    Route::get('/solutions', [PublicController::class, 'solutions']);
    Route::get('/hero-slides', [PublicController::class, 'heroSlides']);
    Route::get('/projects/{slug}', [PublicController::class, 'projectDetail']);
    Route::get('gallery', [Publiccontroller::class, 'gallery']);
    Route::get('gallery-categories', [PublicController::class, 'galleryCategories']);
    Route::get('gallery-placements', [PublicController::class, 'galleryPlacements']);
    Route::get('gallery-section', [PublicController::class, 'gallerySection']);
    Route::get('clients', [PublicControllrt::class, 'clients']);
    Route::get('hero-slides', [PublicController::class, 'heroSlides']);
});

Route::prefix('admin')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware(AdminAuth::class)->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);

        Route::middleware(CheckPermission::class)->group(function () {
            Route::get('/dashboard', [DashboardController::class, 'index']);

            // Users
            Route::get('/users', [UserController::class, 'index']);
            Route::get('/users/get_by_id', [UserController::class, 'get_by_id']);
            Route::post('/users/add', [UserController::class, 'add']);
            Route::post('/users/edit', [UserController::class, 'edit']);
            Route::post('/users/delete', [UserController::class, 'delete']);

            // User Groups
            Route::get('/usergroup', [UserGroupController::class, 'index']);
            Route::get('/usergroup/get_by_id', [UserGroupController::class, 'get_by_id']);
            Route::post('/usergroup/add', [UserGroupController::class, 'add']);
            Route::post('/usergroup/edit', [UserGroupController::class, 'edit']);
            Route::post('/usergroup/delete', [UserGroupController::class, 'delete']);

            // Menus
            Route::get('/menus', [MenuController::class, 'index']);
            Route::get('/menus/get_by_id', [MenuController::class, 'get_by_id']);
            Route::post('/menus/add', [MenuController::class, 'add']);
            Route::post('/menus/edit', [MenuController::class, 'edit']);
            Route::post('/menus/delete', [MenuController::class, 'delete']);

            // Company Profile
            Route::get('/company-profile', [CompanyProfileController::class, 'show']);
            Route::put('/company-profile', [CompanyProfileController::class, 'update']);

            // Company Values
            Route::get('/company-values', [CompanyValueController::class, 'index']);
            Route::post('/company-values', [CompanyValueController::class, 'store']);
            Route::put('/company-values/{id}', [CompanyValueController::class, 'update']);
            Route::delete('/company-values/{id}', [CompanyValueController::class, 'destroy']);

            // Company Social Media
            Route::get('/company-social-media', [CompanySocialMediaController::class, 'index']);
            Route::post('/company-social-media', [CompanySocialMediaController::class, 'store']);
            Route::put('/company-social-media/{id}', [CompanySocialMediaController::class, 'update']);
            Route::delete('/company-social-media/{id}', [CompanySocialMediaController::class, 'destroy']);

            // Service
            Route::get('/services', [ServiceController::class, 'index']);
            Route::post('/services', [ServiceController::class, 'store']);
            Route::put('/services/{id}', [ServiceController::class, 'update']);
            Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

            // Solution
            Route::get('/solutions', [SolutionController::class, 'index']);
            Route::post('/solutions', [SolutionController::class, 'store']);
            Route::put('/solutions/{id}', [SolutionController::class, 'update']);
            Route::delete('/solutions/{id}', [SolutionController::class, 'destroy']);

            // Hero Slides
            Route::get('/hero-slides', [HeroSlideController::class, 'index']);
            Route::post('/hero-slides', [HeroSlideController::class, 'store']);
            Route::put('/hero-slides/{id}', [HeroSlideController::class, 'update']);
            Route::delete('/hero-slides/{id}', [HeroSlideController::class, 'destroy']);

            // Jobs
            Route::apiResource('/jobs', JobController::class);

            //Message
            Route::get('/message', [MessageController::class, 'index']);
            Route::get('/message/get_by_id', [MessageController::class, 'get_by_id']);
            Route::post('/message/mark_read', [MessageController::class, 'mark_read']);
            Route::post('/message/delete', [MessageController::class, 'delete']);

            // Proyek
            Route::get('/project', [ProjectController::class, 'index']);
            Route::get('/project/get_by_id', [ProjectController::class, 'get_by_id']);
            Route::post('/project/add', [ProjectController::class, 'add']);
            Route::post('/project/edit', [ProjectController::class, 'edit']);
            Route::post('/project/delete', [ProjectController::class, 'delete']);

            // 2. Kategori Proyek
            Route::get('/project_category', [ProjectCategoryController::class, 'index']);
            Route::get('/project_category/get_by_id', [ProjectCategoryController::class, 'get_by_id']);
            Route::post('/project_category/add', [ProjectCategoryController::class, 'add']);
            Route::post('/project_category/edit', [ProjectCategoryController::class, 'edit']);
            Route::post('/project_category/delete', [ProjectCategoryController::class, 'delete']);

            // 3. Project Images
            Route::get('/project_image', [ProjectImageController::class, 'index']);
            Route::post('/project_image/add', [ProjectImageController::class, 'add']);
            Route::post('/project_image/set_primary', [ProjectImageController::class, 'set_primary']);
            Route::post('/project_image/update', [ProjectImageController::class, 'update']);
            Route::post('/project_image/delete', [ProjectImageController::class, 'delete']);


            Route::controller(GalleryController::class)->prefix('gallery/gallery_upload')->group(function (){
                Route::get('get_gallery', 'data');
                Route::get('data', 'data');
                Route::get('categories', 'categories');
                Route::get('placements', 'placements');
                Route::get('section', 'getSection');
                Route::post('update_section', 'updateSection');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(GalleryCategoryController::class)->prefix('gallery_category')->group(function () {
                Route::get('data', 'data');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(GalleryPlacementController::class)->prefix('gallery_placement')->group(function () {
                Route::get('data', 'data');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(ProductController::class)->prefix('product/product_list')->group(function () {
                Route::get('get_product', 'data');
                Route::get('data', 'data');
                Route::get('categories', 'categories');
                Route::get('section', 'getSection');
                Route::post('update_section', 'updateSection');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(ProductCategoryController::class)->prefix('product_category')->group(function () {
                Route::get('data', 'data');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(MailConfigController::class)->prefix('config_mail')->group(function () {
                Route::get('/', 'index');
                Route::get('data', 'index');
                Route::post('save', 'save');
                Route::post('update', 'save');
            });

            Route::controller(ClientController::class)->prefix('client')->group(function () {
                Route::get('/', 'data');
                Route::get('data', 'data');
                Route::get('section', 'getSection');
                Route::post('update_section', 'updateSection');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });

            Route::controller(HeroSlideController::class)->prefix('hero')->group(function () {
                Route::get('/', 'data');
                Route::get('data', 'data');
                Route::post('add', 'add');
                Route::post('edit', 'edit');
                Route::post('delete', 'delete');
            });
        });
    });
});