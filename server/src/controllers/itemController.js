import Item from '../models/Item.js';

export async function listItems(req, res, next) {
  try {
    const items = await Item.find().sort({ updatedAt: -1 });
    return res.json(items);
  } catch (error) {
    return next(error);
  }
}

export async function getItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    return res.json(item);
  } catch (error) {
    return next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const item = await Item.create({
      name: req.body.name,
      description: req.body.description
    });
    return res.status(201).json(item);
  } catch (error) {
    return next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        description: req.body.description
      },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    return res.json(item);
  } catch (error) {
    return next(error);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}
