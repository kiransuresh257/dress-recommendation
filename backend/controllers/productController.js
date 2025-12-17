import productService from '../services/productService.js';

/**
 * @desc    Get all products with filtering and pagination
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const filters = {
      category: req.query.category,
      occasion: req.query.occasion,
      colors: req.query.colors,
      styles: req.query.styles,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      budget: req.query.budget,
      size: req.query.size,
      featured: req.query.featured,
      inStock: req.query.inStock,
      search: req.query.search,
      bust: req.query.bust,
      waist: req.query.waist,
      hip: req.query.hip,
      tolerance: req.query.tolerance,
    };

    const options = {
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    };

    const result = await productService.getProducts(filters, options);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const result = await productService.getProductById(req.params.id);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new product
 * @route   POST /api/products
 * @access  Private (Admin)
 */
export const createProduct = async (req, res, next) => {
  try {
    const result = await productService.createProduct(req.body);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private (Admin)
 */
export const updateProduct = async (req, res, next) => {
  try {
    const result = await productService.updateProduct(req.params.id, req.body);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin)
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.params.id);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get product statistics
 * @route   GET /api/products/stats/summary
 * @access  Public
 */
export const getStatistics = async (req, res, next) => {
  try {
    const result = await productService.getStatistics();

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get price range (min and max price)
 * @route   GET /api/products/price-range
 * @access  Public
 */
export const getPriceRange = async (req, res, next) => {
  try {
    const result = await productService.getPriceRange();

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
