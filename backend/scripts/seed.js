import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/Product.js';
import AdminUser from '../models/AdminUser.js';
import RuleConfig from '../models/RuleConfig.js';
import connectDB from '../config/database.js';

dotenv.config();

// ============== UNIQUE PRODUCT DATA ==============

// Women's Maxi Dresses (20 unique)
const womenMaxiDresses = [
  { name: "Aurora Sunset Floral Maxi", desc: "Flowing floor-length dress with hand-painted sunset florals", fabric: "chiffon", colors: ["coral", "peach"], price: 2899, style: ["bohemian", "romantic"] },
  { name: "Midnight Garden Maxi Dress", desc: "Enchanting dark floral print with cascading ruffles", fabric: "georgette", colors: ["navy", "purple"], price: 3299, style: ["elegant", "feminine"] },
  { name: "Coastal Breeze Linen Maxi", desc: "Relaxed fit linen dress perfect for seaside getaways", fabric: "linen", colors: ["white", "beige"], price: 2499, style: ["casual", "minimalist"] },
  { name: "Bohemian Rhapsody Tiered Maxi", desc: "Multi-tiered design with intricate embroidery details", fabric: "cotton", colors: ["terracotta", "gold"], price: 2799, style: ["bohemian", "artistic"] },
  { name: "Sapphire Elegance Evening Maxi", desc: "Luxurious satin finish with delicate beading", fabric: "satin", colors: ["sapphire", "silver"], price: 4599, style: ["elegant", "glamorous"] },
  { name: "Wildflower Meadow Wrap Maxi", desc: "Adjustable wrap style with scattered wildflower print", fabric: "rayon", colors: ["green", "pink"], price: 2199, style: ["casual", "flowy"] },
  { name: "Desert Rose Halter Maxi", desc: "Stunning halter neckline with gradient ombre effect", fabric: "silk", colors: ["dusty-rose", "blush"], price: 3899, style: ["romantic", "chic"] },
  { name: "Ocean Wave Pleated Maxi", desc: "Accordion pleats that flow like gentle waves", fabric: "chiffon", colors: ["teal", "aqua"], price: 2699, style: ["elegant", "modern"] },
  { name: "Tropical Paradise Palm Maxi", desc: "Bold tropical print for vacation-ready style", fabric: "cotton", colors: ["green", "yellow"], price: 1999, style: ["casual", "bold"] },
  { name: "Vintage Lace Overlay Maxi", desc: "Delicate lace overlay with scalloped hem", fabric: "lace", colors: ["ivory", "champagne"], price: 4299, style: ["vintage", "romantic"] },
  { name: "Starlight Sequin Maxi Gown", desc: "All-over sequin embellishment for show-stopping entrance", fabric: "velvet", colors: ["black", "gold"], price: 5999, style: ["glamorous", "statement"] },
  { name: "Garden Party Ruffle Maxi", desc: "Playful ruffles with delicate floral appliqués", fabric: "organza", colors: ["lavender", "mint"], price: 3199, style: ["feminine", "romantic"] },
  { name: "Sunset Strip Ombre Maxi", desc: "Stunning gradient from warm orange to deep purple", fabric: "georgette", colors: ["orange", "purple"], price: 2899, style: ["artistic", "bold"] },
  { name: "Classic Noir Slit Maxi", desc: "Sophisticated black with daring thigh-high slit", fabric: "silk", colors: ["black"], price: 3699, style: ["elegant", "edgy"] },
  { name: "Enchanted Forest Print Maxi", desc: "Whimsical woodland print with hidden animal details", fabric: "rayon", colors: ["forest-green", "brown"], price: 2599, style: ["bohemian", "artistic"] },
  { name: "Pearl Embroidered Bridal Maxi", desc: "Delicate pearl beading perfect for pre-wedding events", fabric: "net", colors: ["white", "pearl"], price: 6999, style: ["elegant", "timeless"] },
  { name: "Boho Crochet Trim Maxi", desc: "Handcrafted crochet details along neckline and hem", fabric: "cotton", colors: ["cream", "rust"], price: 2399, style: ["bohemian", "casual"] },
  { name: "Mediterranean Blue Tile Maxi", desc: "Inspired by Portuguese azulejo tile patterns", fabric: "cotton", colors: ["blue", "white"], price: 2299, style: ["artistic", "classic"] },
  { name: "Cherry Blossom Kimono Maxi", desc: "Japanese-inspired print with wide kimono sleeves", fabric: "silk", colors: ["pink", "white"], price: 4199, style: ["elegant", "feminine"] },
  { name: "Emerald Empress Floor Gown", desc: "Regal velvet gown with train and jewel embellishments", fabric: "velvet", colors: ["emerald", "gold"], price: 7499, style: ["glamorous", "vintage"] }
];

// Women's Midi Dresses (20 unique)
const womenMidiDresses = [
  { name: "Parisian Café Polka Midi", desc: "Classic polka dots with cinched waist and puff sleeves", fabric: "cotton", colors: ["black", "white"], price: 1899, style: ["classic", "chic"] },
  { name: "Office Chic Belted Midi", desc: "Tailored silhouette with matching belt for professional elegance", fabric: "polyester", colors: ["navy", "burgundy"], price: 2299, style: ["professional", "modern"] },
  { name: "Floral Tea Party Midi", desc: "Vintage-inspired tea dress with sweetheart neckline", fabric: "cotton", colors: ["pink", "green"], price: 1699, style: ["vintage", "feminine"] },
  { name: "Minimalist Slip Midi", desc: "Sleek satin slip dress for effortless sophistication", fabric: "satin", colors: ["champagne", "black"], price: 2499, style: ["minimalist", "elegant"] },
  { name: "Knit Ribbed Sweater Midi", desc: "Cozy ribbed knit perfect for autumn styling", fabric: "wool", colors: ["camel", "grey"], price: 2199, style: ["casual", "comfortable"] },
  { name: "Abstract Art Print Midi", desc: "Bold brush stroke print for artistic expression", fabric: "jersey", colors: ["multi"], price: 1999, style: ["artistic", "bold"] },
  { name: "Garden Wrap Midi Dress", desc: "Flattering wrap design with botanical print", fabric: "rayon", colors: ["green", "cream"], price: 1799, style: ["casual", "romantic"] },
  { name: "Cocktail Hour Sequin Midi", desc: "Strategic sequin placement for evening glamour", fabric: "polyester", colors: ["silver", "rose-gold"], price: 3299, style: ["glamorous", "statement"] },
  { name: "Linen Button-Front Midi", desc: "Relaxed linen with coconut shell buttons", fabric: "linen", colors: ["terracotta", "olive"], price: 1899, style: ["casual", "minimalist"] },
  { name: "Romantic Ruched Midi", desc: "Figure-flattering ruching throughout bodice", fabric: "jersey", colors: ["wine", "forest-green"], price: 2099, style: ["romantic", "elegant"] },
  { name: "Pleated Accordion Midi", desc: "Sophisticated knife pleats for movement and grace", fabric: "chiffon", colors: ["blush", "sage"], price: 2399, style: ["elegant", "feminine"] },
  { name: "Denim Shirt Midi Dress", desc: "Classic chambray with rolled sleeves and pockets", fabric: "denim", colors: ["light-blue", "dark-indigo"], price: 1599, style: ["casual", "classic"] },
  { name: "Velvet Burnout Midi", desc: "Luxurious burnout velvet with floral pattern reveal", fabric: "velvet", colors: ["burgundy", "navy"], price: 2899, style: ["elegant", "vintage"] },
  { name: "Striped Nautical Midi", desc: "Crisp stripes with rope belt detail", fabric: "cotton", colors: ["navy", "white"], price: 1699, style: ["classic", "preppy"] },
  { name: "Smocked Bodice Midi", desc: "Elastic smocking for perfect fit and comfort", fabric: "cotton", colors: ["yellow", "coral"], price: 1499, style: ["casual", "bohemian"] },
  { name: "Asymmetric Hem Midi", desc: "Modern asymmetric cut with draped detail", fabric: "georgette", colors: ["black", "emerald"], price: 2599, style: ["modern", "edgy"] },
  { name: "Crochet Lace Midi", desc: "Delicate allover crochet with nude lining", fabric: "lace", colors: ["white", "nude"], price: 2799, style: ["romantic", "feminine"] },
  { name: "Color Block Panel Midi", desc: "Contemporary color blocking in complementary tones", fabric: "polyester", colors: ["blue", "pink", "white"], price: 1999, style: ["modern", "bold"] },
  { name: "Tiered Ruffle Midi", desc: "Playful tiers with delicate ruffled edges", fabric: "chiffon", colors: ["peach", "lavender"], price: 2199, style: ["feminine", "romantic"] },
  { name: "Tailored Blazer Midi", desc: "Structured blazer-style top with flowing skirt", fabric: "polyester", colors: ["black", "grey"], price: 2699, style: ["professional", "sophisticated"] }
];

// Women's Mini Dresses (20 unique)
const womenMiniDresses = [
  { name: "Sparkle Night Out Mini", desc: "Glittering sequin party dress with plunging back", fabric: "polyester", colors: ["gold", "silver"], price: 2499, style: ["glamorous", "edgy"] },
  { name: "Denim Sweetheart Mini", desc: "Retro denim with heart-shaped neckline", fabric: "denim", colors: ["blue"], price: 1299, style: ["casual", "retro"] },
  { name: "Velvet Crush Mini", desc: "Luxe crushed velvet with puff sleeves", fabric: "velvet", colors: ["burgundy", "emerald"], price: 2199, style: ["elegant", "romantic"] },
  { name: "Bandage Bodycon Mini", desc: "Figure-hugging bandage construction for curves", fabric: "polyester", colors: ["black", "red"], price: 1899, style: ["edgy", "fitted"] },
  { name: "Floral Skater Mini", desc: "Twirl-worthy skater silhouette with spring florals", fabric: "cotton", colors: ["pink", "yellow"], price: 1499, style: ["feminine", "casual"] },
  { name: "Leather-Look Mini", desc: "Edgy faux leather with exposed zipper detail", fabric: "polyester", colors: ["black"], price: 1999, style: ["edgy", "bold"] },
  { name: "Ruffle Hem Party Mini", desc: "Playful ruffled hem perfect for dancing", fabric: "chiffon", colors: ["coral", "turquoise"], price: 1799, style: ["feminine", "flirty"] },
  { name: "Lace Overlay Mini", desc: "Romantic lace over solid lining", fabric: "lace", colors: ["white", "black"], price: 2299, style: ["romantic", "elegant"] },
  { name: "Cut-Out Side Mini", desc: "Modern cutouts at waist for peek-a-boo style", fabric: "jersey", colors: ["black", "navy"], price: 1699, style: ["modern", "edgy"] },
  { name: "Tie-Front Mini Dress", desc: "Flirty front tie with gathered detail", fabric: "cotton", colors: ["red", "blue"], price: 1399, style: ["casual", "flirty"] },
  { name: "Metallic Shimmer Mini", desc: "All-over metallic finish for disco vibes", fabric: "polyester", colors: ["rose-gold", "bronze"], price: 2099, style: ["glamorous", "bold"] },
  { name: "Babydoll Smocked Mini", desc: "Comfortable smocked bodice with flared skirt", fabric: "cotton", colors: ["lavender", "mint"], price: 1299, style: ["feminine", "casual"] },
  { name: "Off-Shoulder Bardot Mini", desc: "Elegant Bardot neckline with fitted bodice", fabric: "jersey", colors: ["white", "blush"], price: 1599, style: ["romantic", "elegant"] },
  { name: "Neon Bright Mini", desc: "Electric neon colors for bold statements", fabric: "polyester", colors: ["neon-pink", "neon-green"], price: 1499, style: ["bold", "statement"] },
  { name: "Satin Cowl Neck Mini", desc: "Luxurious cowl draping at neckline", fabric: "satin", colors: ["champagne", "emerald"], price: 2399, style: ["elegant", "sophisticated"] },
  { name: "Graphic Print Mini", desc: "Abstract geometric print for artistic edge", fabric: "cotton", colors: ["multi"], price: 1599, style: ["artistic", "modern"] },
  { name: "Wrap Front Mini", desc: "Flattering wrap style with adjustable fit", fabric: "rayon", colors: ["navy", "forest-green"], price: 1699, style: ["classic", "feminine"] },
  { name: "Feather Trim Mini", desc: "Statement feather trim at hem for drama", fabric: "polyester", colors: ["black", "white"], price: 2799, style: ["glamorous", "statement"] },
  { name: "Jersey T-Shirt Mini", desc: "Effortless casual style in soft jersey", fabric: "jersey", colors: ["grey", "olive"], price: 999, style: ["casual", "comfortable"] },
  { name: "Embellished Party Mini", desc: "Crystal and bead embellishments for sparkle", fabric: "chiffon", colors: ["black", "midnight-blue"], price: 2999, style: ["glamorous", "elegant"] }
];

// Women's Cocktail Dresses (20 unique)
const womenCocktailDresses = [
  { name: "Classic LBD Sheath", desc: "Timeless little black dress with clean lines", fabric: "polyester", colors: ["black"], price: 2499, style: ["classic", "elegant"] },
  { name: "Scarlet Seduction Dress", desc: "Bold red with dramatic sweetheart neckline", fabric: "satin", colors: ["red"], price: 2899, style: ["glamorous", "bold"] },
  { name: "Champagne Toast Dress", desc: "Bubbly champagne color with subtle shimmer", fabric: "silk", colors: ["champagne", "gold"], price: 3299, style: ["elegant", "sophisticated"] },
  { name: "Emerald City Cocktail", desc: "Rich emerald with Art Deco beading", fabric: "velvet", colors: ["emerald"], price: 3599, style: ["vintage", "glamorous"] },
  { name: "Midnight Sparkle Cocktail", desc: "Navy with constellation-like sequin pattern", fabric: "chiffon", colors: ["navy", "silver"], price: 2999, style: ["elegant", "romantic"] },
  { name: "Blush Romance Dress", desc: "Soft blush with delicate lace overlay", fabric: "lace", colors: ["blush", "nude"], price: 2699, style: ["romantic", "feminine"] },
  { name: "Silver Screen Glamour", desc: "Old Hollywood inspired silver satin", fabric: "satin", colors: ["silver"], price: 3199, style: ["glamorous", "vintage"] },
  { name: "Burgundy Velvet Dreams", desc: "Lush velvet with empire waistline", fabric: "velvet", colors: ["burgundy"], price: 2899, style: ["elegant", "romantic"] },
  { name: "Ivory Elegance Cocktail", desc: "Cream colored with pearl button details", fabric: "silk", colors: ["ivory", "pearl"], price: 3499, style: ["elegant", "timeless"] },
  { name: "Teal Temptation Dress", desc: "Stunning teal with asymmetric hemline", fabric: "georgette", colors: ["teal"], price: 2599, style: ["modern", "bold"] },
  { name: "Rose Garden Party", desc: "Dimensional rose appliqués on tulle", fabric: "net", colors: ["dusty-rose", "pink"], price: 3799, style: ["romantic", "feminine"] },
  { name: "Onyx Beaded Cocktail", desc: "Sophisticated black with intricate beadwork", fabric: "silk", colors: ["black"], price: 3999, style: ["elegant", "sophisticated"] },
  { name: "Coral Sunset Cocktail", desc: "Vibrant coral with flattering ruching", fabric: "jersey", colors: ["coral"], price: 2299, style: ["feminine", "bold"] },
  { name: "Plum Perfect Dress", desc: "Deep plum with dramatic cape back", fabric: "chiffon", colors: ["plum"], price: 2799, style: ["elegant", "dramatic"] },
  { name: "Gold Dust Cocktail", desc: "Metallic gold with subtle texture", fabric: "polyester", colors: ["gold"], price: 2699, style: ["glamorous", "statement"] },
  { name: "Sapphire Night Dress", desc: "Royal sapphire with crystal embellishments", fabric: "satin", colors: ["sapphire"], price: 3499, style: ["elegant", "glamorous"] },
  { name: "Mint Fresh Cocktail", desc: "Refreshing mint with pleated skirt detail", fabric: "chiffon", colors: ["mint"], price: 2399, style: ["feminine", "modern"] },
  { name: "Pewter Sophisticate", desc: "Unique pewter grey with modern cut", fabric: "silk", colors: ["pewter", "grey"], price: 3199, style: ["sophisticated", "modern"] },
  { name: "Fuchsia Fiesta Dress", desc: "Electric fuchsia for confident celebrations", fabric: "jersey", colors: ["fuchsia"], price: 2199, style: ["bold", "statement"] },
  { name: "Mauve Moment Cocktail", desc: "Soft mauve with delicate draping", fabric: "georgette", colors: ["mauve"], price: 2599, style: ["romantic", "elegant"] }
];

// Women's Evening Gowns (20 unique)
const womenEveningGowns = [
  { name: "Royal Velvet Ball Gown", desc: "Dramatic velvet ball gown with cathedral train", fabric: "velvet", colors: ["royal-blue", "gold"], price: 8999, style: ["glamorous", "vintage"] },
  { name: "Celestial Star Beaded Gown", desc: "Hand-beaded stars scattered across midnight fabric", fabric: "silk", colors: ["midnight-blue", "silver"], price: 12999, style: ["elegant", "romantic"] },
  { name: "Rose Petal Cascade Gown", desc: "3D rose petals cascading down full skirt", fabric: "organza", colors: ["blush", "dusty-rose"], price: 9999, style: ["romantic", "feminine"] },
  { name: "Goddess Draped Column", desc: "Grecian-inspired draped column silhouette", fabric: "silk", colors: ["ivory", "gold"], price: 7499, style: ["elegant", "classic"] },
  { name: "Midnight Sequin Mermaid", desc: "Show-stopping sequin mermaid with fishtail hem", fabric: "polyester", colors: ["black", "silver"], price: 6999, style: ["glamorous", "edgy"] },
  { name: "Champagne Dreams Gown", desc: "Ethereal champagne tulle with crystal bodice", fabric: "net", colors: ["champagne"], price: 8499, style: ["elegant", "romantic"] },
  { name: "Emerald Empress Gown", desc: "Regal emerald satin with train and jewels", fabric: "satin", colors: ["emerald"], price: 9499, style: ["glamorous", "sophisticated"] },
  { name: "Burgundy Opera Gown", desc: "Dramatic burgundy with off-shoulder cape", fabric: "velvet", colors: ["burgundy"], price: 7999, style: ["elegant", "dramatic"] },
  { name: "Pearl Encrusted Bridal", desc: "Thousands of hand-sewn pearls on silk", fabric: "silk", colors: ["white", "pearl"], price: 15999, style: ["elegant", "timeless"] },
  { name: "Black Swan Feathered Gown", desc: "Dramatic black with feathered skirt detail", fabric: "silk", colors: ["black"], price: 11999, style: ["glamorous", "edgy"] },
  { name: "Aurora Borealis Gown", desc: "Iridescent fabric that shifts colors in light", fabric: "organza", colors: ["purple", "blue", "green"], price: 8999, style: ["artistic", "statement"] },
  { name: "Vintage Hollywood Satin", desc: "1940s inspired bias-cut satin gown", fabric: "satin", colors: ["silver", "champagne"], price: 7499, style: ["vintage", "glamorous"] },
  { name: "Garden of Eden Floral", desc: "Hand-painted florals on flowing chiffon", fabric: "chiffon", colors: ["green", "pink", "coral"], price: 6999, style: ["romantic", "artistic"] },
  { name: "Crystalline Ice Queen", desc: "Thousands of crystals creating ice effect", fabric: "net", colors: ["white", "ice-blue"], price: 13999, style: ["glamorous", "statement"] },
  { name: "Sunset Ombre Chiffon", desc: "Stunning ombre from coral to deep purple", fabric: "chiffon", colors: ["coral", "purple"], price: 5999, style: ["artistic", "romantic"] },
  { name: "Victorian Lace Empress", desc: "Antique-inspired lace with high collar", fabric: "lace", colors: ["ivory", "black"], price: 8999, style: ["vintage", "elegant"] },
  { name: "Modern Minimalist Column", desc: "Clean lines and architectural draping", fabric: "silk", colors: ["white", "black"], price: 6499, style: ["modern", "minimalist"] },
  { name: "Ruby Red Carpet Gown", desc: "Stunning ruby with dramatic side slit", fabric: "satin", colors: ["ruby-red"], price: 7999, style: ["glamorous", "bold"] },
  { name: "Forest Fairy Tulle Gown", desc: "Layered green tulle with leaf appliqués", fabric: "net", colors: ["forest-green", "gold"], price: 9499, style: ["romantic", "whimsical"] },
  { name: "Gilded Age Gold Gown", desc: "Luxurious gold with intricate embroidery", fabric: "silk", colors: ["gold"], price: 14999, style: ["glamorous", "vintage"] }
];

// Women's Sundresses (20 unique)
const womenSundresses = [
  { name: "Lemon Grove Ruffle Sundress", desc: "Fresh lemon print with tiered ruffles", fabric: "cotton", colors: ["yellow", "white"], price: 1299, style: ["casual", "feminine"] },
  { name: "Seaside Stripe Sundress", desc: "Classic navy stripes for beach days", fabric: "linen", colors: ["navy", "white"], price: 1499, style: ["casual", "classic"] },
  { name: "Tropical Hibiscus Sundress", desc: "Bold hibiscus print with smocked bodice", fabric: "rayon", colors: ["red", "green"], price: 1199, style: ["bold", "casual"] },
  { name: "Lavender Fields Sundress", desc: "Delicate lavender print with tie straps", fabric: "cotton", colors: ["lavender", "purple"], price: 1099, style: ["romantic", "feminine"] },
  { name: "Gingham Picnic Sundress", desc: "Sweet gingham check with pockets", fabric: "cotton", colors: ["red", "white"], price: 999, style: ["classic", "casual"] },
  { name: "Sunset Beach Halter", desc: "Vibrant sunset colors in halter style", fabric: "jersey", colors: ["orange", "pink"], price: 1199, style: ["casual", "bold"] },
  { name: "Daisy Chain Mini Sundress", desc: "Scattered daisies on light blue base", fabric: "cotton", colors: ["blue", "white"], price: 1099, style: ["feminine", "casual"] },
  { name: "Boho Crochet Sundress", desc: "Crochet trim with flowing skirt", fabric: "cotton", colors: ["cream", "natural"], price: 1399, style: ["bohemian", "casual"] },
  { name: "Palm Leaf Resort Dress", desc: "Tropical palm leaves for island vibes", fabric: "rayon", colors: ["green", "white"], price: 1299, style: ["casual", "bold"] },
  { name: "Cherry Print Sundress", desc: "Retro cherry print with sweetheart neck", fabric: "cotton", colors: ["red", "white"], price: 1199, style: ["retro", "feminine"] },
  { name: "Eyelet Cotton Sundress", desc: "Delicate eyelet embroidery throughout", fabric: "cotton", colors: ["white"], price: 1499, style: ["romantic", "feminine"] },
  { name: "Tie-Dye Spiral Sundress", desc: "Groovy tie-dye spiral pattern", fabric: "jersey", colors: ["multi"], price: 999, style: ["bohemian", "artistic"] },
  { name: "Olive Garden Linen Dress", desc: "Sophisticated olive linen with buttons", fabric: "linen", colors: ["olive"], price: 1599, style: ["minimalist", "casual"] },
  { name: "Coral Reef Print Dress", desc: "Underwater coral and fish print", fabric: "rayon", colors: ["coral", "turquoise"], price: 1299, style: ["artistic", "casual"] },
  { name: "Sunflower Field Sundress", desc: "Cheerful sunflower print all over", fabric: "cotton", colors: ["yellow", "green"], price: 1099, style: ["casual", "feminine"] },
  { name: "Chambray Button Sundress", desc: "Classic chambray with tortoise buttons", fabric: "denim", colors: ["blue"], price: 1399, style: ["classic", "casual"] },
  { name: "Watermelon Fresh Dress", desc: "Playful watermelon slice print", fabric: "cotton", colors: ["pink", "green"], price: 999, style: ["bold", "casual"] },
  { name: "Meadow Wildflower Sundress", desc: "Scattered wildflower print on cream", fabric: "cotton", colors: ["cream", "multi"], price: 1199, style: ["romantic", "bohemian"] },
  { name: "Seaside Shell Print Dress", desc: "Delicate seashell and starfish print", fabric: "linen", colors: ["beige", "coral"], price: 1399, style: ["casual", "feminine"] },
  { name: "Terracotta Tie-Back Sundress", desc: "Rich terracotta with open back tie", fabric: "linen", colors: ["terracotta"], price: 1499, style: ["casual", "minimalist"] }
];

// ============== MEN'S COLLECTION ==============

// Men's Formal Shirts (20 unique)
const menFormalShirts = [
  { name: "Executive White Broadcloth", desc: "Crisp white cotton broadcloth for boardroom presence", fabric: "cotton", colors: ["white"], price: 1899, style: ["professional", "classic"] },
  { name: "Power Blue Oxford", desc: "Classic blue oxford with button-down collar", fabric: "cotton", colors: ["blue"], price: 1699, style: ["professional", "classic"] },
  { name: "Charcoal Twill Dress Shirt", desc: "Sophisticated twill weave in charcoal grey", fabric: "cotton", colors: ["charcoal"], price: 1999, style: ["professional", "modern"] },
  { name: "Navy Pinstripe Executive", desc: "Subtle pinstripes for distinguished style", fabric: "cotton", colors: ["navy"], price: 2199, style: ["professional", "elegant"] },
  { name: "Lavender French Cuff", desc: "Elegant lavender with french cuff detail", fabric: "cotton", colors: ["lavender"], price: 2399, style: ["elegant", "sophisticated"] },
  { name: "Midnight Satin Dress", desc: "Luxurious satin finish for formal events", fabric: "satin", colors: ["black"], price: 2799, style: ["elegant", "glamorous"] },
  { name: "Sky Blue Herringbone", desc: "Textured herringbone weave in light blue", fabric: "cotton", colors: ["light-blue"], price: 1899, style: ["professional", "classic"] },
  { name: "Cream Silk Business", desc: "Smooth silk blend for luxury occasions", fabric: "silk", colors: ["cream"], price: 3299, style: ["elegant", "sophisticated"] },
  { name: "Steel Grey Poplin", desc: "Smooth poplin in modern steel grey", fabric: "cotton", colors: ["grey"], price: 1799, style: ["professional", "modern"] },
  { name: "Burgundy Slim Fit", desc: "Bold burgundy for confident professionals", fabric: "cotton", colors: ["burgundy"], price: 1999, style: ["modern", "bold"] },
  { name: "Classic Black Formal", desc: "Timeless black for all formal occasions", fabric: "cotton", colors: ["black"], price: 1699, style: ["classic", "elegant"] },
  { name: "Dusty Rose Modern", desc: "Contemporary dusty rose for trendsetters", fabric: "cotton", colors: ["dusty-rose"], price: 1899, style: ["modern", "trendy"] },
  { name: "Royal Blue Spread Collar", desc: "Vibrant royal blue with spread collar", fabric: "cotton", colors: ["royal-blue"], price: 1999, style: ["professional", "bold"] },
  { name: "Sage Green Linen", desc: "Breathable linen in sophisticated sage", fabric: "linen", colors: ["sage"], price: 2299, style: ["elegant", "modern"] },
  { name: "Tuxedo White Pleated", desc: "Classic pleated front for black-tie events", fabric: "cotton", colors: ["white"], price: 2999, style: ["elegant", "classic"] },
  { name: "Mint Fresh Executive", desc: "Cool mint for summer business meetings", fabric: "cotton", colors: ["mint"], price: 1799, style: ["professional", "modern"] },
  { name: "Pewter Dobby Weave", desc: "Unique dobby texture in pewter grey", fabric: "cotton", colors: ["pewter"], price: 2099, style: ["sophisticated", "modern"] },
  { name: "Champagne Celebration", desc: "Subtle champagne for special occasions", fabric: "silk", colors: ["champagne"], price: 3099, style: ["elegant", "sophisticated"] },
  { name: "Forest Green Classic", desc: "Rich forest green for distinguished look", fabric: "cotton", colors: ["forest-green"], price: 1899, style: ["classic", "elegant"] },
  { name: "Pearl Grey Italian Collar", desc: "Italian spread collar in refined pearl grey", fabric: "cotton", colors: ["pearl-grey"], price: 2199, style: ["sophisticated", "elegant"] }
];

// Men's Casual Shirts (20 unique)
const menCasualShirts = [
  { name: "Weekend Chambray Classic", desc: "Soft chambray perfect for casual Fridays", fabric: "denim", colors: ["light-blue"], price: 1299, style: ["casual", "classic"] },
  { name: "Flannel Red Buffalo Check", desc: "Cozy flannel with classic buffalo plaid", fabric: "cotton", colors: ["red", "black"], price: 1399, style: ["casual", "comfortable"] },
  { name: "Linen Beach Day Shirt", desc: "Breathable linen for coastal adventures", fabric: "linen", colors: ["white"], price: 1499, style: ["casual", "minimalist"] },
  { name: "Tropical Print Hawaiian", desc: "Bold tropical print for vacation vibes", fabric: "rayon", colors: ["multi"], price: 1199, style: ["casual", "bold"] },
  { name: "Vintage Denim Western", desc: "Western-style with snap buttons", fabric: "denim", colors: ["dark-indigo"], price: 1599, style: ["vintage", "casual"] },
  { name: "Olive Military Utility", desc: "Utility-inspired with chest pockets", fabric: "cotton", colors: ["olive"], price: 1399, style: ["casual", "modern"] },
  { name: "Navy Gingham Check", desc: "Classic gingham in sophisticated navy", fabric: "cotton", colors: ["navy", "white"], price: 1299, style: ["classic", "casual"] },
  { name: "Henley Grandad Collar", desc: "Relaxed grandad collar in soft cotton", fabric: "cotton", colors: ["grey"], price: 999, style: ["casual", "comfortable"] },
  { name: "Sunset Stripe Oxford", desc: "Multicolor stripes for summer style", fabric: "cotton", colors: ["multi"], price: 1199, style: ["casual", "bold"] },
  { name: "Corduroy Autumn Brown", desc: "Rich corduroy texture for fall", fabric: "cotton", colors: ["brown"], price: 1499, style: ["casual", "vintage"] },
  { name: "Madras Plaid Preppy", desc: "Traditional madras for preppy style", fabric: "cotton", colors: ["multi"], price: 1299, style: ["preppy", "classic"] },
  { name: "Stone Washed Denim", desc: "Soft stone-washed for lived-in feel", fabric: "denim", colors: ["blue"], price: 1399, style: ["casual", "vintage"] },
  { name: "Seersucker Summer Blue", desc: "Breathable seersucker for hot days", fabric: "cotton", colors: ["blue", "white"], price: 1199, style: ["casual", "classic"] },
  { name: "Black Mandarin Collar", desc: "Modern mandarin collar in sleek black", fabric: "cotton", colors: ["black"], price: 1399, style: ["modern", "minimalist"] },
  { name: "Terracotta Desert Shirt", desc: "Earthy terracotta for bohemian style", fabric: "linen", colors: ["terracotta"], price: 1499, style: ["bohemian", "casual"] },
  { name: "Camp Collar Floral", desc: "Retro camp collar with subtle florals", fabric: "rayon", colors: ["navy", "pink"], price: 1299, style: ["vintage", "casual"] },
  { name: "Athletic Stretch Oxford", desc: "Stretch fabric for active lifestyles", fabric: "polyester", colors: ["blue"], price: 1199, style: ["modern", "sporty"] },
  { name: "Brushed Cotton Plaid", desc: "Super soft brushed cotton in plaid", fabric: "cotton", colors: ["green", "navy"], price: 1399, style: ["casual", "comfortable"] },
  { name: "Ivory Linen Relaxed", desc: "Ultimate relaxation in ivory linen", fabric: "linen", colors: ["ivory"], price: 1599, style: ["casual", "minimalist"] },
  { name: "Tie-Dye Festival Shirt", desc: "Groovy tie-dye for music festivals", fabric: "cotton", colors: ["multi"], price: 999, style: ["bohemian", "artistic"] }
];

// Men's Polo Shirts (20 unique)
const menPoloShirts = [
  { name: "Classic Piqué Navy Polo", desc: "Timeless navy piqué for everyday elegance", fabric: "cotton", colors: ["navy"], price: 1199, style: ["classic", "casual"] },
  { name: "Performance Golf White", desc: "Moisture-wicking for the golf course", fabric: "polyester", colors: ["white"], price: 1399, style: ["sporty", "modern"] },
  { name: "Slim Fit Black Polo", desc: "Modern slim cut in sleek black", fabric: "cotton", colors: ["black"], price: 1099, style: ["modern", "minimalist"] },
  { name: "Striped Rugby Polo", desc: "Bold stripes inspired by rugby heritage", fabric: "cotton", colors: ["navy", "white"], price: 1299, style: ["sporty", "classic"] },
  { name: "Luxe Mercerized Grey", desc: "Premium mercerized cotton in charcoal", fabric: "cotton", colors: ["charcoal"], price: 1599, style: ["elegant", "sophisticated"] },
  { name: "Resort Tipped Green", desc: "Classic tipped collar in forest green", fabric: "cotton", colors: ["forest-green"], price: 1199, style: ["classic", "casual"] },
  { name: "Athletic Dry-Fit Red", desc: "High-performance fabric in vibrant red", fabric: "polyester", colors: ["red"], price: 1299, style: ["sporty", "bold"] },
  { name: "Long Sleeve Oxford Polo", desc: "Oxford texture with long sleeves", fabric: "cotton", colors: ["blue"], price: 1399, style: ["classic", "casual"] },
  { name: "Contrast Collar Polo", desc: "Standout contrast collar detail", fabric: "cotton", colors: ["white", "navy"], price: 1199, style: ["modern", "bold"] },
  { name: "Textured Waffle Polo", desc: "Unique waffle knit texture", fabric: "cotton", colors: ["burgundy"], price: 1299, style: ["casual", "modern"] },
  { name: "Zip Neck Sport Polo", desc: "Functional zip neck for active wear", fabric: "polyester", colors: ["grey"], price: 1199, style: ["sporty", "modern"] },
  { name: "Embroidered Crest Polo", desc: "Sophisticated embroidered crest detail", fabric: "cotton", colors: ["navy"], price: 1499, style: ["preppy", "elegant"] },
  { name: "Vintage Wash Olive", desc: "Garment-dyed for vintage appeal", fabric: "cotton", colors: ["olive"], price: 1099, style: ["vintage", "casual"] },
  { name: "Jacquard Pattern Polo", desc: "Subtle jacquard pattern throughout", fabric: "cotton", colors: ["blue"], price: 1399, style: ["elegant", "sophisticated"] },
  { name: "Color Block Modern", desc: "Contemporary color blocking design", fabric: "cotton", colors: ["white", "red", "navy"], price: 1199, style: ["modern", "bold"] },
  { name: "Stretch Comfort Polo", desc: "Added stretch for all-day comfort", fabric: "jersey", colors: ["black"], price: 1099, style: ["comfortable", "modern"] },
  { name: "Mandarin Collar Polo", desc: "Asian-inspired mandarin collar", fabric: "cotton", colors: ["white"], price: 1299, style: ["modern", "minimalist"] },
  { name: "Tennis Club Classic", desc: "Inspired by tennis club heritage", fabric: "cotton", colors: ["white", "green"], price: 1399, style: ["sporty", "classic"] },
  { name: "Heathered Charcoal Polo", desc: "Heathered fabric for depth", fabric: "cotton", colors: ["heather-grey"], price: 1199, style: ["casual", "modern"] },
  { name: "Tropical Palm Polo", desc: "Subtle palm print for resort style", fabric: "cotton", colors: ["navy", "green"], price: 1299, style: ["casual", "bold"] }
];

// Men's T-Shirts (20 unique)
const menTShirts = [
  { name: "Essential Crew Neck White", desc: "Perfect white tee for layering", fabric: "cotton", colors: ["white"], price: 599, style: ["casual", "minimalist"] },
  { name: "Vintage Band Graphic Tee", desc: "Faded band logo for retro vibes", fabric: "cotton", colors: ["black"], price: 799, style: ["vintage", "casual"] },
  { name: "Athletic Performance Tee", desc: "Quick-dry fabric for workouts", fabric: "polyester", colors: ["grey"], price: 899, style: ["sporty", "modern"] },
  { name: "Henley Button Tee", desc: "Casual henley with button placket", fabric: "cotton", colors: ["navy"], price: 899, style: ["casual", "classic"] },
  { name: "V-Neck Soft Touch", desc: "Super soft V-neck in heather", fabric: "jersey", colors: ["heather-grey"], price: 699, style: ["casual", "comfortable"] },
  { name: "Pocket Tee Classic", desc: "Simple pocket detail in charcoal", fabric: "cotton", colors: ["charcoal"], price: 749, style: ["casual", "classic"] },
  { name: "Longline Urban Tee", desc: "Extended length for street style", fabric: "cotton", colors: ["black"], price: 899, style: ["modern", "edgy"] },
  { name: "Striped Breton Navy", desc: "French Breton stripes for style", fabric: "cotton", colors: ["navy", "white"], price: 999, style: ["classic", "casual"] },
  { name: "Organic Earth Green", desc: "Eco-friendly organic cotton", fabric: "cotton", colors: ["olive"], price: 899, style: ["casual", "minimalist"] },
  { name: "Raglan Baseball Tee", desc: "Classic baseball raglan sleeves", fabric: "cotton", colors: ["white", "red"], price: 799, style: ["sporty", "vintage"] },
  { name: "Muscle Fit Gym Tee", desc: "Fitted cut for athletic builds", fabric: "cotton", colors: ["black"], price: 849, style: ["sporty", "modern"] },
  { name: "Graphic Abstract Print", desc: "Modern abstract art print", fabric: "cotton", colors: ["white", "multi"], price: 949, style: ["artistic", "modern"] },
  { name: "Slub Texture Natural", desc: "Natural slub texture for depth", fabric: "cotton", colors: ["natural"], price: 849, style: ["casual", "minimalist"] },
  { name: "Ringer Retro Tee", desc: "Retro ringer collar and cuffs", fabric: "cotton", colors: ["white", "blue"], price: 799, style: ["vintage", "casual"] },
  { name: "Oversized Relaxed Fit", desc: "Trendy oversized silhouette", fabric: "cotton", colors: ["beige"], price: 949, style: ["modern", "comfortable"] },
  { name: "Tie-Dye Spiral Tee", desc: "Groovy spiral tie-dye pattern", fabric: "cotton", colors: ["multi"], price: 899, style: ["bohemian", "artistic"] },
  { name: "Minimalist Logo Tee", desc: "Small logo for subtle branding", fabric: "cotton", colors: ["black"], price: 699, style: ["minimalist", "modern"] },
  { name: "Washed Burgundy Tee", desc: "Pre-washed for lived-in feel", fabric: "cotton", colors: ["burgundy"], price: 799, style: ["vintage", "casual"] },
  { name: "Tech Blend Cool Tee", desc: "Cotton-poly blend stays cool", fabric: "polyester", colors: ["blue"], price: 899, style: ["sporty", "modern"] },
  { name: "Split Hem Detail Tee", desc: "Modern split hem styling", fabric: "cotton", colors: ["grey"], price: 849, style: ["modern", "casual"] }
];

// Men's Jeans (20 unique)
const menJeans = [
  { name: "Classic Straight Dark Indigo", desc: "Timeless straight leg in rich indigo", fabric: "denim", colors: ["indigo"], price: 1999, style: ["classic", "casual"] },
  { name: "Slim Fit Stretch Black", desc: "Modern slim cut with stretch comfort", fabric: "denim", colors: ["black"], price: 2199, style: ["modern", "edgy"] },
  { name: "Relaxed Fit Vintage Wash", desc: "Comfortable relaxed fit, vintage fade", fabric: "denim", colors: ["light-blue"], price: 1899, style: ["vintage", "casual"] },
  { name: "Skinny Raw Selvedge", desc: "Premium Japanese selvedge denim", fabric: "denim", colors: ["raw-indigo"], price: 3499, style: ["modern", "premium"] },
  { name: "Bootcut Classic Blue", desc: "Traditional bootcut for cowboy vibes", fabric: "denim", colors: ["blue"], price: 1799, style: ["classic", "vintage"] },
  { name: "Tapered Athletic Fit", desc: "Room in thighs, tapered at ankle", fabric: "denim", colors: ["dark-blue"], price: 2299, style: ["modern", "sporty"] },
  { name: "Distressed Ripped Knee", desc: "Edgy distressed with ripped knees", fabric: "denim", colors: ["light-blue"], price: 2099, style: ["edgy", "casual"] },
  { name: "High Rise Dad Jeans", desc: "Retro high-rise relaxed fit", fabric: "denim", colors: ["medium-blue"], price: 1899, style: ["vintage", "comfortable"] },
  { name: "Carpenter Utility Jeans", desc: "Work-inspired with utility loops", fabric: "denim", colors: ["indigo"], price: 2199, style: ["casual", "modern"] },
  { name: "Acid Wash 90s Style", desc: "Throwback acid wash finish", fabric: "denim", colors: ["acid-blue"], price: 1799, style: ["vintage", "bold"] },
  { name: "Dark Rinse Business Casual", desc: "Polished dark rinse for office", fabric: "denim", colors: ["dark-indigo"], price: 2399, style: ["professional", "modern"] },
  { name: "Stone Washed Comfort", desc: "Soft stone wash for comfort", fabric: "denim", colors: ["grey-blue"], price: 1699, style: ["casual", "comfortable"] },
  { name: "Black Coated Rocker", desc: "Coated finish for rock edge", fabric: "denim", colors: ["coated-black"], price: 2599, style: ["edgy", "bold"] },
  { name: "Cropped Ankle Length", desc: "Modern cropped length showing ankles", fabric: "denim", colors: ["blue"], price: 1999, style: ["modern", "trendy"] },
  { name: "White Summer Denim", desc: "Crisp white for summer style", fabric: "denim", colors: ["white"], price: 2099, style: ["casual", "bold"] },
  { name: "Worn-In Faded Glory", desc: "Authentic worn-in fading", fabric: "denim", colors: ["faded-blue"], price: 1899, style: ["vintage", "casual"] },
  { name: "Stretch Tech Denim", desc: "Maximum stretch technology", fabric: "denim", colors: ["navy"], price: 2299, style: ["modern", "comfortable"] },
  { name: "Rigid Original Fit", desc: "Traditional rigid denim, no stretch", fabric: "denim", colors: ["indigo"], price: 2499, style: ["classic", "vintage"] },
  { name: "Grey Washed Casual", desc: "Versatile grey for any outfit", fabric: "denim", colors: ["grey"], price: 1899, style: ["casual", "modern"] },
  { name: "Eco-Friendly Sustainable", desc: "Made with recycled materials", fabric: "denim", colors: ["blue"], price: 2699, style: ["casual", "minimalist"] }
];

// Men's Trousers (20 unique)
const menTrousers = [
  { name: "Classic Wool Charcoal", desc: "Tailored wool for boardroom presence", fabric: "wool", colors: ["charcoal"], price: 2999, style: ["professional", "classic"] },
  { name: "Navy Slim Fit Chinos", desc: "Modern slim chinos in versatile navy", fabric: "cotton", colors: ["navy"], price: 1699, style: ["casual", "modern"] },
  { name: "Khaki Pleated Traditional", desc: "Classic pleated front in khaki", fabric: "cotton", colors: ["khaki"], price: 1599, style: ["classic", "professional"] },
  { name: "Black Dress Pants", desc: "Essential black for formal occasions", fabric: "polyester", colors: ["black"], price: 1899, style: ["professional", "elegant"] },
  { name: "Linen Summer Trousers", desc: "Breathable linen for hot days", fabric: "linen", colors: ["beige"], price: 1999, style: ["casual", "minimalist"] },
  { name: "Grey Flannel Executive", desc: "Premium flannel for executive style", fabric: "wool", colors: ["grey"], price: 3299, style: ["professional", "elegant"] },
  { name: "Olive Cargo Utility", desc: "Functional cargo pockets in olive", fabric: "cotton", colors: ["olive"], price: 1599, style: ["casual", "modern"] },
  { name: "Tan Corduroy Classic", desc: "Rich corduroy texture in warm tan", fabric: "cotton", colors: ["tan"], price: 1799, style: ["vintage", "casual"] },
  { name: "Stretch Performance Pants", desc: "4-way stretch for active professionals", fabric: "polyester", colors: ["black"], price: 2199, style: ["modern", "sporty"] },
  { name: "Cream Linen Relaxed", desc: "Relaxed fit cream for resort wear", fabric: "linen", colors: ["cream"], price: 2099, style: ["casual", "minimalist"] },
  { name: "Burgundy Velvet Evening", desc: "Luxurious velvet for special events", fabric: "velvet", colors: ["burgundy"], price: 2899, style: ["elegant", "glamorous"] },
  { name: "Houndstooth Pattern", desc: "Classic houndstooth for distinction", fabric: "wool", colors: ["black", "white"], price: 2599, style: ["classic", "sophisticated"] },
  { name: "Rust Colored Chinos", desc: "Rich rust for autumn styling", fabric: "cotton", colors: ["rust"], price: 1699, style: ["casual", "bold"] },
  { name: "Pinstripe Executive", desc: "Subtle pinstripes for power dressing", fabric: "wool", colors: ["navy"], price: 2999, style: ["professional", "elegant"] },
  { name: "Stone Flat Front", desc: "Clean flat front in versatile stone", fabric: "cotton", colors: ["stone"], price: 1599, style: ["casual", "classic"] },
  { name: "Forest Green Slim", desc: "Modern slim cut in forest green", fabric: "cotton", colors: ["forest-green"], price: 1799, style: ["modern", "bold"] },
  { name: "Check Pattern Smart", desc: "Subtle check for smart casual", fabric: "polyester", colors: ["grey"], price: 1999, style: ["professional", "modern"] },
  { name: "Taupe Pleated Wide Leg", desc: "Trendy wide leg in sophisticated taupe", fabric: "cotton", colors: ["taupe"], price: 2099, style: ["modern", "elegant"] },
  { name: "Navy Tech Travel Pants", desc: "Wrinkle-resistant for travel", fabric: "polyester", colors: ["navy"], price: 2299, style: ["professional", "modern"] },
  { name: "Camel Wool Blend", desc: "Warm wool blend in rich camel", fabric: "wool", colors: ["camel"], price: 2799, style: ["elegant", "classic"] }
];

// Unique image URLs for each product (using reliable image services)
const productImages = {
  // Women's Maxi Dresses (20 unique images)
  maxi: [
    ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500"],
    ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500"],
    ["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500"],
    ["https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500"],
    ["https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=500"],
    ["https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500"],
    ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500"],
    ["https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500"],
    ["https://images.unsplash.com/photo-1550639525-c97d455acf70?w=500"],
    ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500"],
    ["https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=500"],
    ["https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=500"],
    ["https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=500"],
    ["https://images.unsplash.com/photo-1571908599407-cdb918ed83bf?w=500"],
    ["https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500"],
    ["https://images.unsplash.com/photo-1583623025817-d180a2221f0e?w=500"],
    ["https://images.unsplash.com/photo-1562137369-1a1a0bc66744?w=500"],
    ["https://images.unsplash.com/photo-1585914924626-15adac1e6402?w=500"],
    ["https://images.unsplash.com/photo-1590400516695-36d068baa9b4?w=500"],
    ["https://images.unsplash.com/photo-1508424757105-b6d5ad9329d0?w=500"]
  ],
  // Women's Midi Dresses (20 unique images)
  midi: [
    ["https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=500"],
    ["https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=500"],
    ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500"],
    ["https://images.unsplash.com/photo-1612423284934-2850a4ea6b0f?w=500"],
    ["https://images.unsplash.com/photo-1557777586-f6682739fcf3?w=500"],
    ["https://images.unsplash.com/photo-1499939667766-4afceb292d05?w=500"],
    ["https://images.unsplash.com/photo-1559563458-527698bf5295?w=500"],
    ["https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500"],
    ["https://images.unsplash.com/photo-1596993100471-c3905dafa78e?w=500"],
    ["https://images.unsplash.com/photo-1614251055880-ee96e4803393?w=500"],
    ["https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?w=500"],
    ["https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=500"],
    ["https://images.unsplash.com/photo-1623609163859-ca93c959b98a?w=500"],
    ["https://images.unsplash.com/photo-1625050697343-74e1d53c8808?w=500"],
    ["https://images.unsplash.com/photo-1554568218-0f960b8e3254?w=500"],
    ["https://images.unsplash.com/photo-1583496661160-fb5886a0aeae?w=500"],
    ["https://images.unsplash.com/photo-1601762603339-fd61e28b698a?w=500"],
    ["https://images.unsplash.com/photo-1553871618-99a3f3c39693?w=500"],
    ["https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500"],
    ["https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500"]
  ],
  // Women's Mini Dresses (20 unique images)
  mini: [
    ["https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=500"],
    ["https://images.unsplash.com/photo-1583623025817-d180a2221f0e?w=500"],
    ["https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500"],
    ["https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500"],
    ["https://images.unsplash.com/photo-1519554318711-aaf73d61e55d?w=500"],
    ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500"],
    ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500"],
    ["https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500"],
    ["https://images.unsplash.com/photo-1550639525-c97d455acf70?w=500"],
    ["https://images.unsplash.com/photo-1587402092301-725e37c70fd8?w=500"],
    ["https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?w=500"],
    ["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500"],
    ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500"],
    ["https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=500"],
    ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500"],
    ["https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=500"],
    ["https://images.unsplash.com/photo-1551803091-e20673f15770?w=500"],
    ["https://images.unsplash.com/photo-1562137369-1a1a0bc66744?w=500"],
    ["https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500"],
    ["https://images.unsplash.com/photo-1571513722275-4b41940f54b8?w=500"]
  ],
  // Women's Cocktail Dresses (20 unique images)
  cocktail: [
    ["https://images.unsplash.com/photo-1612423284934-2850a4ea6b0f?w=500"],
    ["https://images.unsplash.com/photo-1557777586-f6682739fcf3?w=500"],
    ["https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=500"],
    ["https://images.unsplash.com/photo-1559563458-527698bf5295?w=500"],
    ["https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500"],
    ["https://images.unsplash.com/photo-1571908599407-cdb918ed83bf?w=500"],
    ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500"],
    ["https://images.unsplash.com/photo-1550639525-c97d455acf70?w=500"],
    ["https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500"],
    ["https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=500"],
    ["https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=500"],
    ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500"],
    ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500"],
    ["https://images.unsplash.com/photo-1495385794356-15371f348c31?w=500"],
    ["https://images.unsplash.com/photo-1562137369-1a1a0bc66744?w=500"],
    ["https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500"],
    ["https://images.unsplash.com/photo-1614251055880-ee96e4803393?w=500"],
    ["https://images.unsplash.com/photo-1623609163859-ca93c959b98a?w=500"],
    ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500"],
    ["https://images.unsplash.com/photo-1583496661160-fb5886a0aeae?w=500"]
  ],
  // Women's Evening Gowns (20 unique images)
  "evening-gown": [
    ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500"],
    ["https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500"],
    ["https://images.unsplash.com/photo-1550639525-c97d455acf70?w=500"],
    ["https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=500"],
    ["https://images.unsplash.com/photo-1571908599407-cdb918ed83bf?w=500"],
    ["https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=500"],
    ["https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=500"],
    ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500"],
    ["https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500"],
    ["https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500"],
    ["https://images.unsplash.com/photo-1559563458-527698bf5295?w=500"],
    ["https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500"],
    ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500"],
    ["https://images.unsplash.com/photo-1508424757105-b6d5ad9329d0?w=500"],
    ["https://images.unsplash.com/photo-1562137369-1a1a0bc66744?w=500"],
    ["https://images.unsplash.com/photo-1590400516695-36d068baa9b4?w=500"],
    ["https://images.unsplash.com/photo-1585914924626-15adac1e6402?w=500"],
    ["https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500"],
    ["https://images.unsplash.com/photo-1583623025817-d180a2221f0e?w=500"],
    ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500"]
  ],
  // Women's Sundresses (20 unique images)
  sundress: [
    ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500"],
    ["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500"],
    ["https://images.unsplash.com/photo-1499939667766-4afceb292d05?w=500"],
    ["https://images.unsplash.com/photo-1596993100471-c3905dafa78e?w=500"],
    ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500"],
    ["https://images.unsplash.com/photo-1554568218-0f960b8e3254?w=500"],
    ["https://images.unsplash.com/photo-1553871618-99a3f3c39693?w=500"],
    ["https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500"],
    ["https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500"],
    ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500"],
    ["https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=500"],
    ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500"],
    ["https://images.unsplash.com/photo-1614251055880-ee96e4803393?w=500"],
    ["https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?w=500"],
    ["https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=500"],
    ["https://images.unsplash.com/photo-1623609163859-ca93c959b98a?w=500"],
    ["https://images.unsplash.com/photo-1625050697343-74e1d53c8808?w=500"],
    ["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500"],
    ["https://images.unsplash.com/photo-1587402092301-725e37c70fd8?w=500"],
    ["https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=500"]
  ],
  // Men's Formal Shirts (20 unique images)
  "formal-shirt": [
    ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"],
    ["https://images.unsplash.com/photo-1603252109303-2751441dd157?w=500"],
    ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500"],
    ["https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=500"],
    ["https://images.unsplash.com/photo-1598961942613-ba897716405b?w=500"],
    ["https://images.unsplash.com/photo-1563630423918-b58f07336ac9?w=500"],
    ["https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=500"],
    ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"],
    ["https://images.unsplash.com/photo-1589992896646-d0e3a0b3c8e8?w=500"],
    ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500"],
    ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=500"],
    ["https://images.unsplash.com/photo-1588359348347-9bc6cbbb689e?w=500"],
    ["https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=500"],
    ["https://images.unsplash.com/photo-1598522325074-042db73aa4e6?w=500"],
    ["https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=500"],
    ["https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=500"],
    ["https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=500"],
    ["https://images.unsplash.com/photo-1618517351616-38fb9c5210c6?w=500"],
    ["https://images.unsplash.com/photo-1593030103066-0093718e7177?w=500"],
    ["https://images.unsplash.com/photo-1602810319428-019690571b5b?w=500"]
  ],
  // Men's Casual Shirts (20 unique images)
  "casual-shirt": [
    ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500"],
    ["https://images.unsplash.com/photo-1588359348347-9bc6cbbb689e?w=500"],
    ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500"],
    ["https://images.unsplash.com/photo-1603252109303-2751441dd157?w=500"],
    ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"],
    ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=500"],
    ["https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=500"],
    ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"],
    ["https://images.unsplash.com/photo-1589992896646-d0e3a0b3c8e8?w=500"],
    ["https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=500"],
    ["https://images.unsplash.com/photo-1563630423918-b58f07336ac9?w=500"],
    ["https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=500"],
    ["https://images.unsplash.com/photo-1598961942613-ba897716405b?w=500"],
    ["https://images.unsplash.com/photo-1598522325074-042db73aa4e6?w=500"],
    ["https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=500"],
    ["https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=500"],
    ["https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=500"],
    ["https://images.unsplash.com/photo-1618517351616-38fb9c5210c6?w=500"],
    ["https://images.unsplash.com/photo-1593030103066-0093718e7177?w=500"],
    ["https://images.unsplash.com/photo-1602810319428-019690571b5b?w=500"]
  ],
  // Men's Polo Shirts (20 unique images)
  polo: [
    ["https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=500"],
    ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500"],
    ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500"],
    ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500"],
    ["https://images.unsplash.com/photo-1625910513413-5fc4e5e27e9b?w=500"],
    ["https://images.unsplash.com/photo-1618517351616-38fb9c5210c6?w=500"],
    ["https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=500"],
    ["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500"],
    ["https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=500"],
    ["https://images.unsplash.com/photo-1593030103066-0093718e7177?w=500"],
    ["https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=500"],
    ["https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=500"],
    ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"],
    ["https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=500"],
    ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=500"],
    ["https://images.unsplash.com/photo-1588359348347-9bc6cbbb689e?w=500"],
    ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500"],
    ["https://images.unsplash.com/photo-1598961942613-ba897716405b?w=500"],
    ["https://images.unsplash.com/photo-1563630423918-b58f07336ac9?w=500"],
    ["https://images.unsplash.com/photo-1602810319428-019690571b5b?w=500"]
  ],
  // Men's T-Shirts (20 unique images)
  "t-shirt": [
    ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"],
    ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500"],
    ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500"],
    ["https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500"],
    ["https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500"],
    ["https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=500"],
    ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500"],
    ["https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=500"],
    ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500"],
    ["https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=500"],
    ["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500"],
    ["https://images.unsplash.com/photo-1625910513413-5fc4e5e27e9b?w=500"],
    ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500"],
    ["https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=500"],
    ["https://images.unsplash.com/photo-1593030103066-0093718e7177?w=500"],
    ["https://images.unsplash.com/photo-1627225924765-552d49cf47ad?w=500"],
    ["https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=500"],
    ["https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500"],
    ["https://images.unsplash.com/photo-1574180566232-aaad1b5b8450?w=500"],
    ["https://images.unsplash.com/photo-1554568218-0f960b8e3254?w=500"]
  ],
  // Men's Jeans (20 unique images)
  jeans: [
    ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"],
    ["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500"],
    ["https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=500"],
    ["https://images.unsplash.com/photo-1475178626620-a4d074967452?w=500"],
    ["https://images.unsplash.com/photo-1604176354204-9268737828e4?w=500"],
    ["https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=500"],
    ["https://images.unsplash.com/photo-1565084888279-aca607ecce0c?w=500"],
    ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500"],
    ["https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500"],
    ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500"],
    ["https://images.unsplash.com/photo-1541840031508-d1e8e6e5e8c0?w=500"],
    ["https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500"],
    ["https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?w=500"],
    ["https://images.unsplash.com/photo-1584865288642-42078afe6942?w=500"],
    ["https://images.unsplash.com/photo-1604176424472-9e3bb89c8fb2?w=500"],
    ["https://images.unsplash.com/photo-1598522325074-042db73aa4e6?w=500"],
    ["https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=500"],
    ["https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=500"],
    ["https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=500"],
    ["https://images.unsplash.com/photo-1589992896646-d0e3a0b3c8e8?w=500"]
  ],
  // Men's Trousers (20 unique images)
  trousers: [
    ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500"],
    ["https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500"],
    ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"],
    ["https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?w=500"],
    ["https://images.unsplash.com/photo-1584865288642-42078afe6942?w=500"],
    ["https://images.unsplash.com/photo-1541840031508-d1e8e6e5e8c0?w=500"],
    ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500"],
    ["https://images.unsplash.com/photo-1565084888279-aca607ecce0c?w=500"],
    ["https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=500"],
    ["https://images.unsplash.com/photo-1604176354204-9268737828e4?w=500"],
    ["https://images.unsplash.com/photo-1475178626620-a4d074967452?w=500"],
    ["https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=500"],
    ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"],
    ["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500"],
    ["https://images.unsplash.com/photo-1604176424472-9e3bb89c8fb2?w=500"],
    ["https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500"],
    ["https://images.unsplash.com/photo-1598522325074-042db73aa4e6?w=500"],
    ["https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=500"],
    ["https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=500"],
    ["https://images.unsplash.com/photo-1589992896646-d0e3a0b3c8e8?w=500"]
  ]
};

// Occasion mappings
const categoryOccasions = {
  maxi: ["casual", "party", "date-night", "wedding"],
  midi: ["office", "casual", "date-night", "party"],
  mini: ["party", "cocktail", "date-night"],
  cocktail: ["cocktail", "party", "wedding", "formal"],
  "evening-gown": ["formal", "wedding", "cocktail"],
  sundress: ["casual", "date-night"],
  "formal-shirt": ["office", "formal", "wedding"],
  "casual-shirt": ["casual", "party", "date-night"],
  polo: ["casual", "party"],
  "t-shirt": ["casual"],
  jeans: ["casual", "party"],
  trousers: ["office", "formal", "wedding"]
};

// Size configurations
const femaleSizes = ["XS", "S", "M", "L", "XL"];
const maleSizes = ["S", "M", "L", "XL", "XXL"];

// Convert product data to full product object
const createFullProduct = (item, category, gender, index) => {
  const isFemale = gender === "female";
  const sizes = isFemale ? femaleSizes : maleSizes;
  
  // Measurements vary by category
  let measurements;
  if (category === "maxi" || category === "evening-gown") {
    measurements = { bust: { min: 78, max: 96 }, waist: { min: 62, max: 80 }, hip: { min: 88, max: 106 }, length: 140 + (index % 10) };
  } else if (category === "midi" || category === "cocktail") {
    measurements = { bust: { min: 80, max: 95 }, waist: { min: 64, max: 78 }, hip: { min: 90, max: 104 }, length: 100 + (index % 10) };
  } else if (category === "mini" || category === "sundress") {
    measurements = { bust: { min: 76, max: 92 }, waist: { min: 60, max: 76 }, hip: { min: 86, max: 102 }, length: 80 + (index % 10) };
  } else {
    measurements = { bust: { min: 90, max: 115 }, waist: { min: 75, max: 100 }, hip: { min: 95, max: 120 }, length: 70 + (index % 10) };
  }
  
  // Get unique image for this product based on category and index
  const categoryImgs = productImages[category] || productImages["casual-shirt"];
  const images = categoryImgs[index % categoryImgs.length];
  const occasions = categoryOccasions[category] || ["casual"];
  
  return {
    name: item.name,
    gender: gender,
    category: category,
    fabric: item.fabric,
    styleTags: item.style,
    colors: item.colors,
    sizes: sizes,
    measurements: measurements,
    price: item.price,
    occasions: occasions.slice(0, 2 + (index % 2)),
    images: images,
    description: item.desc,
    inStock: index % 12 !== 0,
    featured: index % 8 === 0
  };
};

// Seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed with unique products...\n');

    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Product.deleteMany({});
    await AdminUser.deleteMany({});
    await RuleConfig.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Generate all products from unique data
    console.log('📦 Generating unique products...');
    const products = [];

    // Women's Collection
    womenMaxiDresses.forEach((item, i) => products.push(createFullProduct(item, "maxi", "female", i)));
    womenMidiDresses.forEach((item, i) => products.push(createFullProduct(item, "midi", "female", i)));
    womenMiniDresses.forEach((item, i) => products.push(createFullProduct(item, "mini", "female", i)));
    womenCocktailDresses.forEach((item, i) => products.push(createFullProduct(item, "cocktail", "female", i)));
    womenEveningGowns.forEach((item, i) => products.push(createFullProduct(item, "evening-gown", "female", i)));
    womenSundresses.forEach((item, i) => products.push(createFullProduct(item, "sundress", "female", i)));

    // Men's Collection
    menFormalShirts.forEach((item, i) => products.push(createFullProduct(item, "formal-shirt", "male", i)));
    menCasualShirts.forEach((item, i) => products.push(createFullProduct(item, "casual-shirt", "male", i)));
    menPoloShirts.forEach((item, i) => products.push(createFullProduct(item, "polo", "male", i)));
    menTShirts.forEach((item, i) => products.push(createFullProduct(item, "t-shirt", "male", i)));
    menJeans.forEach((item, i) => products.push(createFullProduct(item, "jeans", "male", i)));
    menTrousers.forEach((item, i) => products.push(createFullProduct(item, "trousers", "male", i)));

    // Insert products
    console.log('💾 Inserting products into database...');
    const insertedProducts = await Product.insertMany(products);
    console.log(`✅ ${insertedProducts.length} unique products inserted\n`);

    // Create admin user
    console.log('👤 Creating admin user...');
    const admin = await AdminUser.create({
      email: process.env.ADMIN_EMAIL || 'admin@smartdress.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      name: 'System Administrator',
      role: 'super-admin',
    });
    console.log(`✅ Admin user created: ${admin.email}\n`);

    // Create default rule configuration
    console.log('⚙️  Creating default rule configuration...');
    const ruleConfig = await RuleConfig.create({
      name: 'default',
      description: 'Default recommendation engine configuration',
      isActive: true,
      weights: {
        measurementFit: 40,
        styleMatch: 25,
        colorMatch: 15,
        occasionMatch: 20,
      },
      tolerances: {
        measurement: 5,
        priceBuffer: 10,
      },
      scoring: {
        perfectFitBonus: 10,
        multipleStyleBonus: 5,
        multipleColorBonus: 3,
        exactOccasionBonus: 15,
      },
      filters: {
        minResults: 5,
        maxResults: 20,
        minMatchScore: 30,
      },
    });
    console.log(`✅ Rule configuration created: ${ruleConfig.name}\n`);

    // Display statistics
    console.log('📊 Database Statistics:');
    console.log('========================');
    
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    stats.forEach((stat) => {
      console.log(
        `${stat._id.toUpperCase()}: ${stat.count} products (Avg price: ₹${Math.round(stat.avgPrice)})`
      );
    });

    const totalInStock = await Product.countDocuments({ inStock: true });
    const totalFeatured = await Product.countDocuments({ featured: true });
    
    console.log(`\nIn Stock: ${totalInStock}`);
    console.log(`Featured: ${totalFeatured}`);
    console.log(`Out of Stock: ${insertedProducts.length - totalInStock}`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Admin Credentials:');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
    console.log('\n✨ You can now start using the API!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
