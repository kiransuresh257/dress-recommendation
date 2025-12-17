import Product from '../models/Product.js';

/**
 * Product Service Layer
 * Handles business logic for product operations
 */
class ProductService {
  /**
   * Get all products with filtering and pagination
   * @param {Object} filters - Filter criteria
   * @param {Object} options - Pagination and sorting options
   * @returns {Promise<Object>} Products and metadata
   */
  async getProducts(filters = {}, options = {}) {
    try {
      // Build query
      const query = this.buildQuery(filters);

      // Pagination
      const page = parseInt(options.page) || 1;
      const limit = parseInt(options.limit) || 20;
      const skip = (page - 1) * limit;

      // Sorting
      const sortBy = options.sortBy || 'createdAt';
      const sortOrder = options.sortOrder === 'asc' ? 1 : -1;
      const sort = { [sortBy]: sortOrder };

      // Execute query with pagination
      const [products, total] = await Promise.all([
        Product.find(query).sort(sort).skip(skip).limit(limit).lean(),
        Product.countDocuments(query),
      ]);

      return {
        success: true,
        data: products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      };
    } catch (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }
  }

  /**
   * Get single product by ID
   * @param {String} id - Product ID
   * @returns {Promise<Object>} Product data
   */
  async getProductById(id) {
    try {
      const product = await Product.findById(id).lean();

      if (!product) {
        throw new Error('Product not found');
      }

      return {
        success: true,
        data: product,
      };
    } catch (error) {
      throw new Error(`Failed to fetch product: ${error.message}`);
    }
  }

  /**
   * Create new product
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} Created product
   */
  async createProduct(productData) {
    try {
      const product = await Product.create(productData);

      return {
        success: true,
        data: product,
        message: 'Product created successfully',
      };
    } catch (error) {
      throw new Error(`Failed to create product: ${error.message}`);
    }
  }

  /**
   * Update product
   * @param {String} id - Product ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated product
   */
  async updateProduct(id, updateData) {
    try {
      const product = await Product.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!product) {
        throw new Error('Product not found');
      }

      return {
        success: true,
        data: product,
        message: 'Product updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update product: ${error.message}`);
    }
  }

  /**
   * Delete product
   * @param {String} id - Product ID
   * @returns {Promise<Object>} Success message
   */
  async deleteProduct(id) {
    try {
      const product = await Product.findByIdAndDelete(id);

      if (!product) {
        throw new Error('Product not found');
      }

      return {
        success: true,
        message: 'Product deleted successfully',
      };
    } catch (error) {
      throw new Error(`Failed to delete product: ${error.message}`);
    }
  }

  /**
   * Build MongoDB query from filters
   * @param {Object} filters - Filter criteria
   * @returns {Object} MongoDB query object
   */
  buildQuery(filters) {
    const query = {};

    // In stock filter (default to true)
    if (filters.inStock !== undefined) {
      query.inStock = filters.inStock === 'true' || filters.inStock === true;
    } else {
      query.inStock = true; // Default: only show in-stock items
    }

    // Gender filter
    if (filters.gender) {
      query.gender = filters.gender.toLowerCase();
    }

    // Category filter
    if (filters.category) {
      query.category = filters.category.toLowerCase();
    }

    // Occasion filter
    if (filters.occasion) {
      query.occasions = filters.occasion.toLowerCase();
    }

    // Color filter (match any of the colors)
    if (filters.colors) {
      const colorsArray = Array.isArray(filters.colors)
        ? filters.colors
        : filters.colors.split(',').map((c) => c.trim().toLowerCase());
      query.colors = { $in: colorsArray };
    }

    // Style tags filter (match any of the styles)
    if (filters.styles) {
      const stylesArray = Array.isArray(filters.styles)
        ? filters.styles
        : filters.styles.split(',').map((s) => s.trim().toLowerCase());
      query.styleTags = { $in: stylesArray };
    }

    // Price range filter
    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) {
        query.price.$gte = parseFloat(filters.minPrice);
      }
      if (filters.maxPrice) {
        query.price.$lte = parseFloat(filters.maxPrice);
      }
    }

    // Budget filter (convenience for maxPrice)
    if (filters.budget && !filters.maxPrice) {
      query.price = { ...query.price, $lte: parseFloat(filters.budget) };
    }

    // Size filter
    if (filters.size) {
      query.sizes = filters.size.toUpperCase();
    }

    // Featured filter
    if (filters.featured !== undefined) {
      query.featured = filters.featured === 'true' || filters.featured === true;
    }

    // Search by name (case-insensitive)
    if (filters.search) {
      query.name = { $regex: filters.search, $options: 'i' };
    }

    // Measurement filters (for fit-based queries)
    if (filters.bust || filters.waist || filters.hip) {
      if (filters.bust) {
        const bust = parseFloat(filters.bust);
        const tolerance = parseFloat(filters.tolerance) || 5;
        query['measurements.bust.min'] = { $lte: bust + tolerance };
        query['measurements.bust.max'] = { $gte: bust - tolerance };
      }
      if (filters.waist) {
        const waist = parseFloat(filters.waist);
        const tolerance = parseFloat(filters.tolerance) || 5;
        query['measurements.waist.min'] = { $lte: waist + tolerance };
        query['measurements.waist.max'] = { $gte: waist - tolerance };
      }
      if (filters.hip) {
        const hip = parseFloat(filters.hip);
        const tolerance = parseFloat(filters.tolerance) || 5;
        query['measurements.hip.min'] = { $lte: hip + tolerance };
        query['measurements.hip.max'] = { $gte: hip - tolerance };
      }
    }

    return query;
  }

  /**
   * Get product statistics
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics() {
    try {
      const [
        total,
        inStock,
        outOfStock,
        byCategory,
        priceStats,
      ] = await Promise.all([
        Product.countDocuments(),
        Product.countDocuments({ inStock: true }),
        Product.countDocuments({ inStock: false }),
        Product.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Product.aggregate([
          {
            $group: {
              _id: null,
              avgPrice: { $avg: '$price' },
              minPrice: { $min: '$price' },
              maxPrice: { $max: '$price' },
            },
          },
        ]),
      ]);

      return {
        success: true,
        data: {
          total,
          inStock,
          outOfStock,
          byCategory,
          pricing: priceStats[0] || {},
        },
      };
    } catch (error) {
      throw new Error(`Failed to fetch statistics: ${error.message}`);
    }
  }

  /**
   * Get price range (min and max) from all in-stock products
   * @returns {Promise<Object>} Price range
   */
  async getPriceRange() {
    try {
      const priceStats = await Product.aggregate([
        { $match: { inStock: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
          },
        },
      ]);

      const result = priceStats[0] || { minPrice: 1000, maxPrice: 5000 };

      return {
        success: true,
        data: {
          minPrice: result.minPrice,
          maxPrice: result.maxPrice,
        },
      };
    } catch (error) {
      throw new Error(`Failed to fetch price range: ${error.message}`);
    }
  }
}

export default new ProductService();
