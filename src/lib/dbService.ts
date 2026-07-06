import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from './firebase';
import { Product, ProductType } from '../types';

/**
 * dbService offers a fully typed interface for Firestore CRUD operations
 * targeting products, services (jasa), and rental items (sewa).
 */
export const dbService = {
  /**
   * ==========================================
   * GENERAL PRODUCT OPERATIONS (ALL TYPES)
   * ==========================================
   */

  /**
   * Fetches all products (items, rentals, and services) from Firestore.
   * Sorted by creation date (descending) by default.
   */
  async getProducts(): Promise<Product[]> {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as Product);
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  /**
   * Fetches products filtered by a specific type (e.g. 'barang', 'sewa', or 'jasa').
   */
  async getProductsByType(type: ProductType): Promise<Product[]> {
    try {
      const q = query(
        collection(db, 'products'), 
        where('type', '==', type),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as Product);
    } catch (error) {
      console.error(`Error fetching products of type ${type}:`, error);
      throw error;
    }
  },

  /**
   * Fetches a single product by its unique ID.
   */
  async getProductById(id: string): Promise<Product | null> {
    try {
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as Product;
      }
      return null;
    } catch (error) {
      console.error(`Error fetching product with ID ${id}:`, error);
      throw error;
    }
  },

  /**
   * Creates a new product, rental, or service entry in Firestore.
   */
  async createProduct(
    productData: Omit<
      Product, 
      | 'id' 
      | 'createdAt' 
      | 'rating' 
      | 'reviewsCount' 
      | 'qualityRating' 
      | 'responseRating' 
      | 'honestyRating'
    > & { id?: string }
  ): Promise<Product> {
    try {
      const id = productData.id || `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const newProduct: Product = {
        ...productData,
        id,
        rating: 5.0,
        reviewsCount: 0,
        qualityRating: 5.0,
        responseRating: 5.0,
        honestyRating: 5.0,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'products', id), newProduct);
      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  /**
   * Updates an existing product's fields in Firestore.
   */
  async updateProduct(id: string, updates: Partial<Omit<Product, 'id'>>): Promise<void> {
    try {
      const docRef = doc(db, 'products', id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error(`Error updating product with ID ${id}:`, error);
      throw error;
    }
  },

  /**
   * Deletes a product from Firestore.
   */
  async deleteProduct(id: string): Promise<void> {
    try {
      const docRef = doc(db, 'products', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting product with ID ${id}:`, error);
      throw error;
    }
  },

  /**
   * ==========================================
   * SPECIALIZED: GOODS / BARANG CRUD
   * ==========================================
   */

  /**
   * Fetches only physical goods ('barang') from Firestore.
   */
  async getGoods(): Promise<Product[]> {
    return this.getProductsByType('barang');
  },

  /**
   * Creates a physical goods product.
   */
  async createGoods(
    goodsData: Omit<
      Product, 
      | 'id' 
      | 'type'
      | 'createdAt' 
      | 'rating' 
      | 'reviewsCount' 
      | 'qualityRating' 
      | 'responseRating' 
      | 'honestyRating'
    > & { id?: string }
  ): Promise<Product> {
    return this.createProduct({
      ...goodsData,
      type: 'barang'
    });
  },

  /**
   * ==========================================
   * SPECIALIZED: RENTALS / SEWA CRUD
   * ==========================================
   */

  /**
   * Fetches only rental items ('sewa') from Firestore.
   */
  async getRentals(): Promise<Product[]> {
    return this.getProductsByType('sewa');
  },

  /**
   * Creates a rental item.
   */
  async createRental(
    rentalData: Omit<
      Product, 
      | 'id' 
      | 'type'
      | 'createdAt' 
      | 'rating' 
      | 'reviewsCount' 
      | 'qualityRating' 
      | 'responseRating' 
      | 'honestyRating'
    > & { id?: string }
  ): Promise<Product> {
    return this.createProduct({
      ...rentalData,
      type: 'sewa'
    });
  },

  /**
   * ==========================================
   * SPECIALIZED: SERVICES / JASA CRUD
   * ==========================================
   */

  /**
   * Fetches only academic/creative services ('jasa') from Firestore.
   */
  async getServices(): Promise<Product[]> {
    return this.getProductsByType('jasa');
  },

  /**
   * Creates a service item.
   */
  async createService(
    serviceData: Omit<
      Product, 
      | 'id' 
      | 'type'
      | 'createdAt' 
      | 'rating' 
      | 'reviewsCount' 
      | 'qualityRating' 
      | 'responseRating' 
      | 'honestyRating'
    > & { id?: string }
  ): Promise<Product> {
    return this.createProduct({
      ...serviceData,
      type: 'jasa'
    });
  }
};
