import type { Schema, Struct } from '@strapi/strapi';

export interface SharedTextItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_text_items';
  info: {
    displayName: 'Text Item';
    icon: 'bulletList';
  };
  attributes: {
    text: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface ToolFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_tool_faq_items';
  info: {
    displayName: 'FAQ Item';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ToolFeatureItem extends Struct.ComponentSchema {
  collectionName: 'components_tool_feature_items';
  info: {
    displayName: 'Feature Item';
    icon: 'apps';
  };
  attributes: {
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    scenario: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    use_value: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface ToolUseCaseItem extends Struct.ComponentSchema {
  collectionName: 'components_tool_use_case_items';
  info: {
    displayName: 'Use Case Item';
    icon: 'filter';
  };
  attributes: {
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'shared.text-item': SharedTextItem;
      'tool.faq-item': ToolFaqItem;
      'tool.feature-item': ToolFeatureItem;
      'tool.use-case-item': ToolUseCaseItem;
    }
  }
}
