import Item from '../models/Item.js';

export async function listItems(req, res, next) {
  try {
    const filter = {};
    for (const field of ['site', 'floor', 'stationId']) {
      if (req.query[field]) {
        filter[field] = req.query[field];
      }
    }
    const items = await Item.find(filter).sort({ updatedAt: -1 });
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
      description: req.body.description,
      code: req.body.code,
      room: req.body.room,
      category: req.body.category,
      status: req.body.status,
      site: req.body.site,
      floor: req.body.floor,
      stationId: req.body.stationId,
      model: req.body.model,
      serial: req.body.serial,
      assetTag: req.body.assetTag,
      wallPort: req.body.wallPort,
      switchPort: req.body.switchPort,
      vlan: req.body.vlan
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
        description: req.body.description,
        code: req.body.code,
        room: req.body.room,
        category: req.body.category,
        status: req.body.status,
        site: req.body.site,
        floor: req.body.floor,
        stationId: req.body.stationId,
        model: req.body.model,
        serial: req.body.serial,
        assetTag: req.body.assetTag,
        wallPort: req.body.wallPort,
        switchPort: req.body.switchPort,
        vlan: req.body.vlan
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
