import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useBlogStore = create()(
  persist(
    (set, get) => ({
      blogs: [],
      loading: false,
      error: null,
      lastFetch: null,
      cacheHit: false,

      fetchBlogs: async (forceRefresh = false) => {
        const state = get();
        const now = Date.now();
        const fiveMinutes = 5 * 60 * 1000;
        
        if (!forceRefresh && state.lastFetch && state.blogs.length > 0) {
          if (now - state.lastFetch < fiveMinutes) {
            console.log('Using client-side cached blogs');
            return;
          }
        }

        set({ loading: true, error: null });
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/blogs?depth=2&limit=0`, {
            headers: {
              'Authorization': `users API-Key ${process.env.NEXT_PUBLIC_API_KEY}`
            }
          });

          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || `HTTP error! Status: ${res.status}`);
          }

          // Check if response was from cache
          const cacheStatus = res.headers.get('X-Cache');
          const responseData = await res.json();

          const fetchedBlogs = Array.isArray(responseData.docs)
            ? responseData.docs
            : []; 

          console.log(`Fetched ${fetchedBlogs.length} blogs (Cache: ${cacheStatus || 'UNKNOWN'})`);

          set({ 
            blogs: fetchedBlogs, 
            loading: false,
            lastFetch: now,
            cacheHit: cacheStatus === 'HIT'
          });

        } catch (e) {
          console.error('Error fetching blogs:', e);
          set({ error: e.message || 'An unknown error occurred.', loading: false });
        }
      },

      // Get a single blog by ID from the store
      getBlogById: (id) => {
        const state = get();
        return state.blogs.find(blog => blog.id === id);
      },

      // Get a single blog by slug from the store
      getBlogBySlug: (slug) => {
        const state = get();
        return state.blogs.find(blog => blog.slug === slug);
      },

      // Get blogs by category
      getBlogsByCategory: (category) => {
        const state = get();
        return state.blogs.filter(blog => blog.category === category);
      },

      // Search blogs
      searchBlogs: (query) => {
        const state = get();
        const lowercaseQuery = query.toLowerCase();
        return state.blogs.filter(blog => 
          blog.name?.toLowerCase().includes(lowercaseQuery) ||
          blog.shortNote?.toLowerCase().includes(lowercaseQuery) ||
          blog.category?.toLowerCase().includes(lowercaseQuery)
        );
      },

      setBlogs: (newBlogs) => set({ blogs: newBlogs }),
      
      // Clear cache and force refresh
      clearCache: () => {
        set({ lastFetch: null });
        localStorage.removeItem('blog-storage');
      }
    }),
    {
      name: 'blog-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        blogs: state.blogs,
        lastFetch: state.lastFetch 
      }),
    }
  )
)

export const useDomainStore = create()(
  persist(
    (set, get) => ({
      domains: [],
      auctions: [],
      loading: false,
      error: null,

      fetchDomains: async () => {
        set({ loading: true, error: null });
        try {
          const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/domains`;
        
          const res = await fetch(url, {
            method: 'GET',
            mode: 'cors',
            credentials: 'include',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            }
          });

          if (!res.ok) {
            let errorMessage = `HTTP error! Status: ${res.status}`;
            try {
              const errorData = await res.json();
              errorMessage = errorData.message || errorMessage;
            } catch (parseError) {
              console.error('Error parsing error response:', parseError);
            }
            throw new Error(errorMessage);
          }

          const responseData = await res.json();
          const fetchedDomains = responseData.domains || [];

          set({ domains: fetchedDomains, loading: false });

        } catch (e) {
          console.error('Error fetching domains:', e);
          set({ error: e.message || 'An unknown error occurred.', loading: false });
        }
      },      
      setDomains: (newDomains) => set({ domains: newDomains }),
    }),
    {
      name: 'domain-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const useSalesStore = create()(
  persist(
    (set, get) => ({
      sales: [],
      loading: false,
      error: null,
      monthlyTotal: 0,
      monthlyCount: 0,
      TotalSum: 0,

      fetchSales: async (userId) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sales?userId=${userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include'
          });
          
          if (!response.ok) {
            let errorMessage = `HTTP error! Status: ${response.status}`;
            try {
              const errorData = await response.json();
              errorMessage = errorData.message || errorMessage;
            } catch (parseError) {
              console.error('Error parsing error response:', parseError);
            }
            throw new Error(errorMessage);
          }

          const data = await response.json();
          const fetchedSales = data.sales || [];
          
          // Calculate statistics
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          
          const { count, sum, total } = fetchedSales.reduce(
            (acc, sale) => {
              const saleDate = new Date(sale.createdAt);
              if (
                saleDate.getMonth() === currentMonth &&
                saleDate.getFullYear() === currentYear
              ) {
                acc.count += 1;
                acc.sum += parseFloat(sale.price || 0);
              }
              acc.total += parseFloat(sale.price || 0);
              return acc;
            },
            { count: 0, sum: 0, total: 0 }
          );

          set({
            sales: fetchedSales, 
            loading: false,
            monthlyTotal: sum,
            monthlyCount: count,
            TotalSum: total
          });

        } catch (error) {
          console.error('Error fetching sales data:', error);
          set({ 
            error: error.message || 'Failed to fetch sales data', 
            loading: false 
          });
        }
      },
      setSales: (newSales) => set({ sales: newSales }),
    }),
    {
      name: 'sales-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const useLeadsStore = create()(
  persist(
    (set, get) => ({
      leads: [],
      loading: false,
      error: null,

      fetchLeads: async (userId) => {
        console.log('fetching leads')
        set({ loading: true, error: null });
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/leads?userId=${userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include'
          });
          
          if (!response.ok) {
            let errorMessage = `HTTP error! Status: ${response.status}`;
            try {
              const errorData = await response.json();
              errorMessage = errorData.message || errorMessage;
            } catch (parseError) {
              console.error('Error parsing error response:', parseError);
            }
            throw new Error(errorMessage);
          }

          const data = await response.json();
          console.log('Leads API response:', data);
          const fetchedLeads = data.leads || [];

          set({
            leads: fetchedLeads, 
            loading: false
          });

        } catch (error) {
          console.error('Error fetching leads data:', error);
          set({ 
            error: error.message || 'Failed to fetch leads data', 
            loading: false 
          });
        }
      },
      setLeads: (newLeads) => set({ leads: newLeads }),
    }),
    {
      name: 'leads-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const useAuctionStore = create()(
  persist(
    (set, get) => ({
      auctions: [],
      loading: false,
      error: null,

      fetchAuctions: async () => {
        set({ loading: true, error: null });
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auctions?depth=2&limit=0`, {
            headers: {
              'Authorization': `users API-Key ${process.env.NEXT_PUBLIC_API_KEY}`
            }
          });

          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || `HTTP error! Status: ${res.status}`);
          }

          const responseData = await res.json();

          const fetchedAuctions = Array.isArray(responseData.docs)
            ? responseData.docs
            : []; 

          set({ auctions: fetchedAuctions, loading: false });

        } catch (e) {
          console.error('Error fetching blogs:', e);
          set({ error: e.message || 'An unknown error occurred.', loading: false });
        }
      },
      setAuctions: (newAuctions) => set({ auctions: newAuctions }),
    }),
    {
      name: 'blog-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const useCartStore = create()(
  persist(
    (set, get) => ({
      cart: [],
      cartDetails: [],
      loading: false,
      error: null,
      totalAmount: 0,

      fetchCart: async () => {
        set({ loading: true, error: null });
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/cart`, {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (res.status === 401) {
            // User not authenticated, use local cart
            console.log('User not authenticated, using local cart');
            set({ loading: false });
            return;
          }

          if (!res.ok) {
            throw new Error(`Failed to fetch cart: ${res.status}`);
          }

          const data = await res.json();
          
          // Update cart with domain IDs from backend
          const domainIds = data.cartItems?.map(item => item.domainId) || [];
          
          set({ 
            cart: domainIds,
            cartDetails: data.cartItems || [],
            totalAmount: data.totalAmount || 0,
            loading: false 
          });

        } catch (error) {
          console.error('Error fetching cart:', error);
          set({ 
            error: error.message || 'Failed to fetch cart', 
            loading: false 
          });
        }
      },

      syncCart: async () => {
        // Sync local cart with backend when user logs in
        const state = get();
        if (state.cart.length === 0) return;

        try {
          // Add each local cart item to backend
          for (const domainId of state.cart) {
            await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/cart/add`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ domainId })
            });
          }
          
          // Fetch updated cart from backend
          await get().fetchCart();
        } catch (error) {
          console.error('Error syncing cart:', error);
        }
      },

      addToCart: (domainId) => set((state) => {
        if (!state.cart.includes(domainId)) {
          return { cart: [...state.cart, domainId] };
        }
        return state;
      }),

      removeFromCart: (domainId) => set((state) => ({
        cart: state.cart.filter(id => id !== domainId),
        cartDetails: state.cartDetails.filter(item => item.domainId !== domainId)
      })),

      clearCart: () => set({ 
        cart: [], 
        cartDetails: [],
        totalAmount: 0 
      }),

      isInCart: (domainId) => {
        const state = get();
        return state.cart.includes(domainId);
      },

      getCartCount: () => {
        const state = get();
        return state.cart.length;
      }
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        cart: state.cart // Only persist cart IDs in localStorage
      }),
    }
  )
)

export const useWishListStore = create()(
  persist(
    (set, get) => ({
      wishlist: [],
      wishlistDetails: [],
      loading: false,
      error: null,
      totalAmount: 0,

      fetchWishList: async () => {
        set({ loading: true, error: null });
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/wishlist`, {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (res.status === 401) {
            console.log('User not authenticated, using local wishlist');
            set({ loading: false });
            return;
          }

          if (!res.ok) {
            throw new Error(`Failed to fetch wishlist: ${res.status}`);
          }

          const data = await res.json();
          const domainIds = data.wishlistItems?.map(item => item.domainId) || [];
          
          set({ 
            wishlist: domainIds,
            wishlistDetails: data.wishlistItems || [],
            totalAmount: data.totalAmount || 0,
            loading: false 
          });

        } catch (error) {
          console.error('Error fetching wishlist:', error);
          set({ 
            error: error.message || 'Failed to fetch wishlist', 
            loading: false 
          });
        }
      },

      syncWishlist: async () => {
        const state = get();
        if (state.wishlist.length === 0) return;

        try {
          for (const domainId of state.wishlist) {
            await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/wishlist/add`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ domainId })
            });
          }
          
          await get().fetchWishList();
        } catch (error) {
          console.error('Error syncing wishlist:', error);
        }
      },

      addToWishlist: async (domainId) => {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/wishlist/add`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ domainId })
          });

          if (res.ok) {
            set((state) => {
              if (!state.wishlist.includes(domainId)) {
                return { wishlist: [...state.wishlist, domainId] };
              }
              return state;
            });
            await get().fetchWishList();
            return { success: true };
          } else {
            const error = await res.json();
            return { success: false, message: error.message };
          }
        } catch (error) {
          console.error('Error adding to wishlist:', error);
          return { success: false, message: error.message };
        }
      },

      removeFromWishlist: async (domainId) => {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/wishlist/remove`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ domainId })
          });

          if (res.ok) {
            set((state) => ({
              wishlist: state.wishlist.filter(id => id !== domainId),
              wishlistDetails: state.wishlistDetails.filter(item => item.domainId !== domainId)
            }));
            return { success: true };
          } else {
            const error = await res.json();
            return { success: false, message: error.message };
          }
        } catch (error) {
          console.error('Error removing from wishlist:', error);
          return { success: false, message: error.message };
        }
      },

      clearWishlist: () => set({ 
        wishlist: [], 
        wishlistDetails: [],
        totalAmount: 0 
      }),

      isInWishlist: (domainId) => {
        const state = get();
        return state.wishlist.includes(domainId);
      },

      getWishlistCount: () => {
        const state = get();
        return state.wishlist.length;
      }
    }),
    {
      name: 'wishlist-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        wishlist: state.wishlist 
      }),
    }
  )
)