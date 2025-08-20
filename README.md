# Customer Journey Flow

## Run locally with npm

1. Install dependencies:
   
   ```bash
   npm install
   ```

2. Start the local dev server (with hot reload):
   
   ```bash
   npm run dev
   ```
   The app will be served at http://127.0.0.1:5173 and will auto‑reload when you edit files (HTML/CSS/JS).



An interactive visual tool for mapping and designing customer journeys. Create, connect, and customize stages to visualize your customer's path from awareness to purchase.

![Customer Journey Flow Demo](https://img.shields.io/badge/demo-live-green)

## Features

- **Interactive Flow Builder**: Drag and drop interface for creating customer journey stages
- **Visual Connections**: Connect stages with smooth curved lines to map the customer path
- **Editable Stages**: Double-click any stage title to customize it
- **Real-time Updates**: Instant visual feedback as you build your journey
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark Theme**: Professional dark interface optimized for extended use

## Quick Start

1. Clone this repository:
   ```bash
   git clone https://github.com/your-username/customer-journey-flow.git
   cd customer-journey-flow
   ```

2. Open `index.html` in your web browser:
   ```bash
   open index.html
   ```
   Or simply double-click the `index.html` file.

That's it! No build process or dependencies required.

## Usage

### Basic Operations

- **Add Stage**: Click the "➕ Add Stage" button to create a new journey stage
- **Edit Stage**: Double-click any stage title to rename it
- **Move Stage**: Drag stages around the canvas by clicking and holding the stage header
- **Connect Stages**: Drag from a right port (output) to a left port (input) to create connections
- **Delete Connection**: Click a connection line to select it, then press Delete or Backspace
- **Reset**: Use the "♻️ Reset" button to restore the default customer journey stages

### Keyboard Shortcuts

- `Delete` or `Backspace`: Remove selected connection
- `Enter`: Confirm stage title edit
- `Escape`: Cancel stage title edit

### Default Journey Stages

The application comes with four pre-configured stages representing a typical customer journey:

1. **Awareness** - Customer becomes aware of your product/service
2. **Consideration** - Customer evaluates your offering
3. **Decision** - Customer decides to move forward
4. **Purchase** - Customer completes the transaction

## Customization

### Styling

The application uses CSS custom properties for easy theming. Key color variables are defined at the top of the `index.html` file:

```css
:root {
  --bg: #0f1320;        /* Background color */
  --panel: #131a2a;     /* Panel color */
  --text: #e6edf3;      /* Text color */
  --accent: #5cc8ff;    /* Accent color */
  --node: #192337;      /* Node background */
  /* ... more variables */
}
```

### Adding New Features

The application is built with vanilla JavaScript and follows a simple state management pattern:

```javascript
const state = {
  nodes: [],  // Journey stages
  links: [],  // Connections between stages
  selection: { linkId: null },
};
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Project Structure

```
customer-journey-flow/
├── index.html          # Main application file
├── README.md          # This file
└── .gitignore         # Git ignore rules
```

### Local Development

Since this is a static HTML application, you can:

1. **Simple**: Open `index.html` directly in your browser
2. **Local Server**: Use any static file server:
   ```bash
   # Python
   python -m http.server 8000
   
   # Node.js
   npx serve .
   
   # PHP
   php -S localhost:8000
   ```

### Code Organization

The application is structured as a single-file solution for simplicity:

- **HTML**: Semantic structure with accessibility features
- **CSS**: Modern flexbox/grid layout with CSS custom properties
- **JavaScript**: Vanilla ES6+ with event-driven architecture

## Contributing

We welcome contributions! Here's how to get started:

### Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly in multiple browsers
5. Commit with descriptive messages: `git commit -m "Add feature description"`
6. Push to your fork: `git push origin feature-name`
7. Create a Pull Request

### Development Guidelines

- **Code Style**: Follow existing patterns and conventions
- **Browser Testing**: Test in Chrome, Firefox, Safari, and Edge
- **Mobile**: Ensure features work on touch devices
- **Accessibility**: Maintain keyboard navigation and screen reader support
- **Performance**: Keep the application lightweight and responsive

### Testing

Before submitting changes:

1. Test basic functionality (add/edit/connect/delete stages)
2. Verify keyboard shortcuts work correctly
3. Check responsive behavior on different screen sizes
4. Ensure touch interactions work on mobile devices
5. Validate HTML and CSS syntax

### Bug Reports

When reporting bugs, please include:

- Browser and version
- Operating system
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

### Feature Requests

For new features:

- Describe the use case
- Explain the expected behavior
- Consider backward compatibility
- Include mockups or examples if helpful

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Changelog

### v1.0.0 (Current)
- Initial release
- Interactive drag-and-drop interface
- Stage editing and connection management
- Responsive design
- Default customer journey template

## Support

If you encounter issues or have questions:

1. Check the [Issues](../../issues) page for similar problems
2. Create a new issue with detailed information
3. For general questions, use the [Discussions](../../discussions) tab

## Acknowledgments

- Built with modern web standards (HTML5, CSS3, ES6+)
- Inspired by visual workflow tools and customer journey mapping best practices
- Dark theme optimized for professional use cases
