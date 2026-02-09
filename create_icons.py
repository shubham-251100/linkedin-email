from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size):
    # Create a new image with LinkedIn blue background
    img = Image.new('RGB', (size, size), '#0a66c2')
    draw = ImageDraw.Draw(img)
    
    # Draw a simple envelope icon (representing email)
    margin = size // 6
    
    # Envelope rectangle
    rect_coords = [margin, margin + size//8, size - margin, size - margin - size//8]
    draw.rectangle(rect_coords, outline='white', width=max(2, size//40))
    
    # Envelope flap
    center_x = size // 2
    top_y = margin + size//8
    bottom_y = size // 2
    left_x = margin
    right_x = size - margin
    
    draw.line([left_x, top_y, center_x, bottom_y], fill='white', width=max(2, size//40))
    draw.line([right_x, top_y, center_x, bottom_y], fill='white', width=max(2, size//40))
    
    # Save the image
    img.save(f'icon{size}.png')
    print(f'Created icon{size}.png')

# Create icons in different sizes
for size in [16, 48, 128]:
    create_icon(size)

print('All icons created successfully!')
